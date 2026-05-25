import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import type { Job, Staff, Vehicle } from "../types";
import { JobCard } from "./JobCard";
import { VehicleCard } from "./VehicleCard";
import { Icon } from "./Icon";

type Props = {
  jobs: Job[];
  vehicles: Vehicle[];
  staffById: Record<string, Staff>;
  unavailableSet: Set<string>;
  onAddJob: () => void;
  onAddVehicle: () => void;
  onUpdateJob: (id: string, patch: Partial<Job>) => void;
  onRemoveJob: (id: string) => void;
  onRemoveStaffFromJob: (jobId: string, staffId: string) => void;
  onViewJob: (id: string) => void;
  onUpdateVehicle: (id: string, patch: Partial<Vehicle>) => void;
  onRemoveVehicle: (id: string) => void;
};

const Pool = ({ id, children, className }: { id: string; children: ReactNode; className?: string }) => {
  const { setNodeRef, isOver } = useDroppable({ id, data: { kind: id } });
  return (
    <div ref={setNodeRef} className={`pool ${className ?? ""} ${isOver ? "over" : ""}`}>
      {children}
    </div>
  );
};

export const RightSidebar = ({
  jobs, vehicles, staffById, unavailableSet,
  onAddJob, onAddVehicle,
  onUpdateJob, onRemoveJob, onRemoveStaffFromJob, onViewJob,
  onUpdateVehicle, onRemoveVehicle,
}: Props) => {
  return (
    <aside className="right-sidebar">
      <div className="right-section">
        <div className="sidebar-head">
          <Icon name="briefcase" size={12} />
          <span>UNASSIGNED</span>
          <span className="count">{jobs.length}</span>
        </div>
        <div className="sidebar-sub">Scheduled for this day</div>
        <Pool id="jobs-pool">
          {jobs.length === 0 && <div className="empty">No unassigned jobs — drop here to send one back</div>}
          {jobs.map((j) => (
            <JobCard
              key={j.id}
              job={j}
              crew={null}
              staffById={staffById}
              unavailableSet={unavailableSet}
              onUpdate={(patch) => onUpdateJob(j.id, patch)}
              onRemove={() => onRemoveJob(j.id)}
              onRemoveStaff={(sid) => onRemoveStaffFromJob(j.id, sid)}
              onUnassignCrew={() => {}}
              onView={() => onViewJob(j.id)}
            />
          ))}
        </Pool>
        <button className="add-btn" onClick={onAddJob}>
          <Icon name="plus" size={13} />
          Add job
        </button>
      </div>

      <div className="right-section">
        <div className="sidebar-head">
          <Icon name="truck" size={12} />
          <span>VEHICLES</span>
          <span className="count">{vehicles.length}</span>
        </div>
        <Pool id="vehicles-pool">
          {vehicles.length === 0 && <div className="empty">All vehicles assigned — drop here to unassign</div>}
          {vehicles.map((v) => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              onUpdate={(patch) => onUpdateVehicle(v.id, patch)}
              onRemove={() => onRemoveVehicle(v.id)}
            />
          ))}
        </Pool>
        <button className="add-btn" onClick={onAddVehicle}>
          <Icon name="plus" size={13} />
          Add vehicle
        </button>
      </div>
    </aside>
  );
};
