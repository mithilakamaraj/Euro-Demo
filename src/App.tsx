import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import type { AppState, DayData, Job, Vehicle } from "./types";
import { emptyDay } from "./types";
import { loadState, saveState, nextColor } from "./storage";
import { formatLong, shiftDays, todayISO } from "./dateUtils";
import { uid } from "./utils";
import { StaffSidebar } from "./components/StaffSidebar";
import { CrewColumn } from "./components/CrewColumn";
import { RightSidebar } from "./components/RightSidebar";
import { Icon } from "./components/Icon";
import { JobDetailsModal } from "./components/JobDetailsModal";
import "./App.css";

const findPrevDayKey = (days: Record<string, DayData>, target: string): string | null => {
  const earlier = Object.keys(days).filter((k) => k < target).sort();
  return earlier.length ? earlier[earlier.length - 1] : null;
};

const ensureDay = (state: AppState, iso: string): AppState => {
  if (state.days[iso]) return state;
  return { ...state, days: { ...state.days, [iso]: emptyDay() } };
};

const cloneFromDay = (source: DayData): DayData => ({
  crews: source.crews.map((c) => ({ ...c, id: uid("crew"), staffIds: [...c.staffIds] })),
  vehicles: source.vehicles.map((v) => ({ ...v, id: uid("veh"), crewId: null })),
  jobs: [],
  unavailableStaffIds: [],
});

const App = () => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [dateISO, setDateISO] = useState<string>(() => todayISO());
  const [highlightedCrews, setHighlightedCrews] = useState<Set<string> | null>(null);
  const [viewingJobId, setViewingJobId] = useState<string | null>(null);

  useEffect(() => {
    setState((s) => ensureDay(s, dateISO));
  }, [dateISO]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const day = state.days[dateISO] ?? emptyDay();
  const staffById = useMemo(
    () => Object.fromEntries(state.staff.map((s) => [s.id, s])),
    [state.staff]
  );

  const crewsByStaff = useMemo(() => {
    const map: Record<string, { id: string; name: string }[]> = {};
    for (const c of day.crews) {
      for (const sid of c.staffIds) {
        (map[sid] ??= []).push({ id: c.id, name: c.name });
      }
    }
    return map;
  }, [day.crews]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const mutateDay = (fn: (d: DayData) => DayData) => {
    setState((s) => {
      const current = s.days[dateISO] ?? emptyDay();
      return { ...s, days: { ...s.days, [dateISO]: fn(current) } };
    });
  };

  // Staff
  const addStaff = (name: string) =>
    setState((s) => ({
      ...s,
      staff: [...s.staff, { id: uid("s"), name, color: nextColor(s.staff.length) }],
    }));
  const removeStaff = (id: string) =>
    setState((s) => ({ ...s, staff: s.staff.filter((x) => x.id !== id) }));

  const setStaffAvailability = (staffId: string, available: boolean) =>
    mutateDay((d) => {
      const set = new Set(d.unavailableStaffIds);
      if (available) set.delete(staffId);
      else set.add(staffId);
      return { ...d, unavailableStaffIds: Array.from(set) };
    });
  const toggleStaffAvailability = (staffId: string) =>
    mutateDay((d) => {
      const set = new Set(d.unavailableStaffIds);
      if (set.has(staffId)) set.delete(staffId);
      else set.add(staffId);
      return { ...d, unavailableStaffIds: Array.from(set) };
    });

  // Crew
  const addCrew = (staffIds: string[] = []) =>
    mutateDay((d) => ({
      ...d,
      crews: [
        ...d.crews,
        { id: uid("crew"), name: `Crew ${d.crews.length + 1}`, staffIds, leadId: null },
      ],
    }));
  const renameCrew = (id: string, name: string) =>
    mutateDay((d) => ({ ...d, crews: d.crews.map((c) => (c.id === id ? { ...c, name } : c)) }));
  const removeCrew = (id: string) =>
    mutateDay((d) => ({
      ...d,
      crews: d.crews.filter((c) => c.id !== id),
      jobs: d.jobs.map((j) => (j.crewId === id ? { ...j, crewId: null } : j)),
      vehicles: d.vehicles.map((v) => (v.crewId === id ? { ...v, crewId: null } : v)),
    }));
  const addStaffToCrew = (crewId: string, staffId: string) =>
    mutateDay((d) => ({
      ...d,
      crews: d.crews.map((c) =>
        c.id === crewId && !c.staffIds.includes(staffId)
          ? { ...c, staffIds: [...c.staffIds, staffId] }
          : c
      ),
    }));
  const removeStaffFromCrew = (crewId: string, staffId: string) =>
    mutateDay((d) => ({
      ...d,
      crews: d.crews.map((c) =>
        c.id === crewId
          ? {
              ...c,
              staffIds: c.staffIds.filter((id) => id !== staffId),
              leadId: c.leadId === staffId ? null : c.leadId,
            }
          : c
      ),
    }));

  const toggleCrewLead = (crewId: string, staffId: string) =>
    mutateDay((d) => ({
      ...d,
      crews: d.crews.map((c) =>
        c.id === crewId ? { ...c, leadId: c.leadId === staffId ? null : staffId } : c
      ),
    }));

  // Jobs
  const addJob = () =>
    setState((s) => {
      const current = s.days[dateISO] ?? emptyDay();
      const counter = s.jobCounter + 1;
      const newJob: Job = {
        id: uid("job"),
        number: String(counter),
        taskType: "Erect",
        title: "",
        client: "",
        poNumber: "",
        crewId: null,
        staffIds: [],
      };
      return {
        ...s,
        jobCounter: counter,
        days: { ...s.days, [dateISO]: { ...current, jobs: [...current.jobs, newJob] } },
      };
    });
  const updateJob = (id: string, patch: Partial<Job>) =>
    mutateDay((d) => ({ ...d, jobs: d.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) }));
  const removeJob = (id: string) =>
    mutateDay((d) => ({ ...d, jobs: d.jobs.filter((j) => j.id !== id) }));
  const assignJobToCrew = (jobId: string, crewId: string) =>
    mutateDay((d) => {
      const crew = d.crews.find((c) => c.id === crewId);
      if (!crew) return d;
      return {
        ...d,
        jobs: d.jobs.map((j) =>
          j.id === jobId ? { ...j, crewId, staffIds: [...crew.staffIds] } : j
        ),
      };
    });
  const unassignJob = (jobId: string) =>
    mutateDay((d) => ({
      ...d,
      jobs: d.jobs.map((j) => (j.id === jobId ? { ...j, crewId: null } : j)),
    }));
  const addStaffToJob = (jobId: string, staffId: string) =>
    mutateDay((d) => ({
      ...d,
      jobs: d.jobs.map((j) =>
        j.id === jobId && !j.staffIds.includes(staffId)
          ? { ...j, staffIds: [...j.staffIds, staffId] }
          : j
      ),
    }));
  const removeStaffFromJob = (jobId: string, staffId: string) =>
    mutateDay((d) => ({
      ...d,
      jobs: d.jobs.map((j) =>
        j.id === jobId ? { ...j, staffIds: j.staffIds.filter((id) => id !== staffId) } : j
      ),
    }));

  // Vehicles
  const addVehicle = () =>
    setState((s) => {
      const current = s.days[dateISO] ?? emptyDay();
      const counter = s.vehicleCounter + 1;
      const v: Vehicle = {
        id: uid("veh"),
        number: String(counter),
        label: "",
        crewId: null,
      };
      return {
        ...s,
        vehicleCounter: counter,
        days: { ...s.days, [dateISO]: { ...current, vehicles: [...current.vehicles, v] } },
      };
    });
  const updateVehicle = (id: string, patch: Partial<Vehicle>) =>
    mutateDay((d) => ({
      ...d,
      vehicles: d.vehicles.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    }));
  const removeVehicle = (id: string) =>
    mutateDay((d) => ({ ...d, vehicles: d.vehicles.filter((v) => v.id !== id) }));
  const assignVehicleToCrew = (vehicleId: string, crewId: string) =>
    mutateDay((d) => ({
      ...d,
      vehicles: d.vehicles.map((v) => (v.id === vehicleId ? { ...v, crewId } : v)),
    }));
  const unassignVehicle = (vehicleId: string) =>
    mutateDay((d) => ({
      ...d,
      vehicles: d.vehicles.map((v) => (v.id === vehicleId ? { ...v, crewId: null } : v)),
    }));

  // Resolve the parent crew (if any) for a drop target that is itself a job or vehicle.
  const resolveCrewForDrop = (over: { kind: string; jobId?: string; vehicleId?: string }, d: DayData): string | null => {
    if (over.kind === "job" && over.jobId) {
      const job = d.jobs.find((j) => j.id === over.jobId);
      return job?.crewId ?? null;
    }
    if (over.kind === "vehicle" && over.vehicleId) {
      const veh = d.vehicles.find((v) => v.id === over.vehicleId);
      return veh?.crewId ?? null;
    }
    return null;
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const a = active.data.current as
      | { kind: string; staffId?: string; jobId?: string; vehicleId?: string }
      | undefined;
    const o = over.data.current as
      | { kind: string; crewId?: string; jobId?: string; vehicleId?: string }
      | undefined;
    if (!a || !o) return;

    if (a.kind === "staff" && a.staffId) {
      if (o.kind === "crew" && o.crewId) addStaffToCrew(o.crewId, a.staffId);
      else if (o.kind === "job" && o.jobId) addStaffToJob(o.jobId, a.staffId);
      else if (o.kind === "staff-off") setStaffAvailability(a.staffId, false);
      else if (o.kind === "staff-available") setStaffAvailability(a.staffId, true);
      return;
    }

    if (a.kind === "job" && a.jobId) {
      if (o.kind === "crew" && o.crewId) {
        assignJobToCrew(a.jobId, o.crewId);
      } else if (o.kind === "jobs-pool") {
        unassignJob(a.jobId);
      } else {
        // Job dropped on another job/vehicle inside a crew → assign to that crew.
        const crewId = resolveCrewForDrop(o, day);
        if (crewId) assignJobToCrew(a.jobId, crewId);
      }
      return;
    }

    if (a.kind === "vehicle" && a.vehicleId) {
      if (o.kind === "crew" && o.crewId) {
        assignVehicleToCrew(a.vehicleId, o.crewId);
      } else if (o.kind === "vehicles-pool") {
        unassignVehicle(a.vehicleId);
      } else {
        const crewId = resolveCrewForDrop(o, day);
        if (crewId) assignVehicleToCrew(a.vehicleId, crewId);
      }
      return;
    }
  };

  const isToday = dateISO === todayISO();
  const unassignedJobs = day.jobs.filter((j) => j.crewId === null);
  const unassignedVehicles = day.vehicles.filter((v) => v.crewId === null);
  const unavailableSet = useMemo(
    () => new Set(day.unavailableStaffIds),
    [day.unavailableStaffIds]
  );
  const prevDayKey = findPrevDayKey(state.days, dateISO);
  const prevDay = prevDayKey ? state.days[prevDayKey] : null;
  const canCopyFromPrev =
    !!prevDay && prevDay.crews.length > 0 && day.crews.length === 0;

  const copyFromPreviousDay = () => {
    if (!prevDay) return;
    setState((s) => ({
      ...s,
      days: { ...s.days, [dateISO]: cloneFromDay(prevDay) },
    }));
  };

  const handleHighlight = (crewIds: string[] | null) => {
    setHighlightedCrews(crewIds ? new Set(crewIds) : null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="users" size={18} />
          </span>
          <h1>Crew Board</h1>
        </div>
        <button className="btn ghost" onClick={() => setDateISO(todayISO())} disabled={isToday}>
          <Icon name="calendar" size={14} />
          Today
        </button>
      </header>

      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="layout">
          <StaffSidebar
            staff={state.staff}
            crewsByStaff={crewsByStaff}
            unavailableSet={unavailableSet}
            onAdd={addStaff}
            onRemove={removeStaff}
            onToggleAvailability={toggleStaffAvailability}
            onHighlightCrews={handleHighlight}
          />

          <main className="board">
            <div className="board-head">
              <div className="date-nav">
                <button className="icon-btn" onClick={() => setDateISO(shiftDays(dateISO, -1))} aria-label="Previous day">
                  <Icon name="chevron-left" />
                </button>
                <div className="date-label">
                  <strong>{formatLong(dateISO)}</strong>
                  {isToday && <span className="pill">TODAY</span>}
                </div>
                <button className="icon-btn" onClick={() => setDateISO(shiftDays(dateISO, 1))} aria-label="Next day">
                  <Icon name="chevron-right" />
                </button>
              </div>
              <div className="actions">
                {canCopyFromPrev && (
                  <button className="btn ghost" onClick={copyFromPreviousDay}>
                    <Icon name="copy" size={14} />
                    Copy crews from {prevDayKey ? formatLong(prevDayKey).split(",")[0] : "previous day"}
                  </button>
                )}
                <button className="btn primary" onClick={() => addCrew()}>
                  <Icon name="plus" size={14} />
                  New crew
                </button>
              </div>
            </div>

            <div className="crew-columns">
              {day.crews.length === 0 && (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Icon name="users" size={28} />
                  </div>
                  <h3>No crews yet</h3>
                  <p>
                    Drag a staff member here, click <strong>New crew</strong>
                    {canCopyFromPrev && <> , or copy yesterday's crews</>}.
                  </p>
                  <div className="empty-state-actions">
                    <button className="btn primary" onClick={() => addCrew()}>
                      <Icon name="plus" size={14} />
                      New crew
                    </button>
                    {canCopyFromPrev && (
                      <button className="btn ghost" onClick={copyFromPreviousDay}>
                        <Icon name="copy" size={14} />
                        Copy from previous day
                      </button>
                    )}
                  </div>
                </div>
              )}
              {day.crews.map((c) => {
                const highlighted = highlightedCrews?.has(c.id) ?? false;
                return (
                  <div key={c.id} className={highlighted ? "crew-highlight-wrap" : undefined}>
                    <CrewColumn
                      crew={c}
                      jobs={day.jobs.filter((j) => j.crewId === c.id)}
                      vehicles={day.vehicles.filter((v) => v.crewId === c.id)}
                      staffById={staffById}
                      unavailableSet={unavailableSet}
                      onRename={(name) => renameCrew(c.id, name)}
                      onRemove={() => removeCrew(c.id)}
                      onRemoveStaff={(sid) => removeStaffFromCrew(c.id, sid)}
                      onToggleLead={(sid) => toggleCrewLead(c.id, sid)}
                      onUpdateJob={updateJob}
                      onRemoveJob={removeJob}
                      onUnassignJob={unassignJob}
                      onRemoveStaffFromJob={removeStaffFromJob}
                      onViewJob={setViewingJobId}
                      onUnassignVehicle={unassignVehicle}
                    />
                  </div>
                );
              })}
            </div>
          </main>

          <RightSidebar
            jobs={unassignedJobs}
            vehicles={unassignedVehicles}
            staffById={staffById}
            unavailableSet={unavailableSet}
            onAddJob={addJob}
            onAddVehicle={addVehicle}
            onUpdateJob={updateJob}
            onRemoveJob={removeJob}
            onRemoveStaffFromJob={removeStaffFromJob}
            onViewJob={setViewingJobId}
            onUpdateVehicle={updateVehicle}
            onRemoveVehicle={removeVehicle}
          />
        </div>
      </DndContext>

      {viewingJobId && (() => {
        const job = day.jobs.find((j) => j.id === viewingJobId);
        if (!job) return null;
        const crew = job.crewId ? day.crews.find((c) => c.id === job.crewId) ?? null : null;
        return (
          <JobDetailsModal
            job={job}
            crew={crew}
            staffById={staffById}
            unavailableSet={unavailableSet}
            onUpdate={(patch) => updateJob(job.id, patch)}
            onRemove={() => removeJob(job.id)}
            onClose={() => setViewingJobId(null)}
          />
        );
      })()}
    </div>
  );
};

export default App;
