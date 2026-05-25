import { useDroppable } from "@dnd-kit/core";
import type { Crew, Job, Staff, Vehicle } from "../types";
import { StaffChip } from "./StaffChip";
import { JobCard } from "./JobCard";
import { VehicleChip } from "./VehicleChip";
import { Icon } from "./Icon";

type Props = {
  crew: Crew;
  jobs: Job[];
  vehicles: Vehicle[];
  staffById: Record<string, Staff>;
  unavailableSet: Set<string>;
  onRename: (name: string) => void;
  onRemove: () => void;
  onRemoveStaff: (staffId: string) => void;
  onToggleLead: (staffId: string) => void;
  onUpdateJob: (id: string, patch: Partial<Job>) => void;
  onRemoveJob: (id: string) => void;
  onUnassignJob: (id: string) => void;
  onRemoveStaffFromJob: (jobId: string, staffId: string) => void;
  onViewJob: (id: string) => void;
  onUnassignVehicle: (id: string) => void;
};

export const CrewColumn = ({
  crew, jobs, vehicles, staffById, unavailableSet,
  onRename, onRemove, onRemoveStaff, onToggleLead,
  onUpdateJob, onRemoveJob, onUnassignJob, onRemoveStaffFromJob, onViewJob,
  onUnassignVehicle,
}: Props) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `crew:${crew.id}`,
    data: { kind: "crew", crewId: crew.id },
  });

  return (
    <div ref={setNodeRef} className={`crew-column ${isOver ? "over" : ""}`}>
      <div className="crew-column-head">
        <div className="crew-name-row">
          <input
            className="crew-name"
            value={crew.name}
            onChange={(e) => onRename(e.target.value)}
          />
          <span className="count">{crew.staffIds.length}</span>
          <button className="row-x" onClick={onRemove} aria-label="Remove crew">
            <Icon name="close" size={14} />
          </button>
        </div>
        {vehicles.length > 0 && (
          <div className="crew-vehicles">
            {vehicles.map((v) => (
              <VehicleChip key={v.id} vehicle={v} onUnassign={() => onUnassignVehicle(v.id)} />
            ))}
          </div>
        )}
      </div>

      <div className="crew-section">
        <div className="section-head">
          <Icon name="users" size={12} />
          <span>MEMBERS</span>
          <span className="section-count">{crew.staffIds.length}</span>
        </div>
        <div className="section-body">
          {crew.staffIds.length === 0 && <div className="empty">Drop staff here</div>}
          {[...crew.staffIds]
            .sort((a, b) => (a === crew.leadId ? -1 : b === crew.leadId ? 1 : 0))
            .map((sid) => {
              const s = staffById[sid];
              if (!s) return null;
              return (
                <StaffChip
                  key={sid}
                  staff={s}
                  dragId={`staff-in:crew:${crew.id}:${sid}`}
                  onRemove={() => onRemoveStaff(sid)}
                  onToggleLead={() => onToggleLead(sid)}
                  isLead={crew.leadId === sid}
                  unavailable={unavailableSet.has(sid)}
                  compact
                />
              );
            })}
        </div>
      </div>

      <div className="crew-section">
        <div className="section-head">
          <Icon name="briefcase" size={12} />
          <span>JOBS</span>
          <span className="section-count">{jobs.length}</span>
        </div>
        <div className="section-body">
          {jobs.length === 0 && <div className="empty">Drop jobs here</div>}
          {jobs.map((j) => (
            <JobCard
              key={j.id}
              job={j}
              crew={crew}
              staffById={staffById}
              unavailableSet={unavailableSet}
              onUpdate={(patch) => onUpdateJob(j.id, patch)}
              onRemove={() => onRemoveJob(j.id)}
              onRemoveStaff={(sid) => onRemoveStaffFromJob(j.id, sid)}
              onUnassignCrew={() => onUnassignJob(j.id)}
              onView={() => onViewJob(j.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
