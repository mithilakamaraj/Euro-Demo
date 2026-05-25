import { useDraggable } from "@dnd-kit/core";
import type { Staff } from "../types";
import { initials } from "../utils";
import { Icon } from "./Icon";

type Props = {
  staff: Staff;
  dragId: string;
  onRemove?: () => void;
  mismatch?: boolean;
  compact?: boolean;
  isLead?: boolean;
  unavailable?: boolean;
  onToggleLead?: () => void;
};

export const StaffChip = ({
  staff, dragId, onRemove, mismatch, compact, isLead, unavailable, onToggleLead,
}: Props) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId,
    data: { kind: "staff", staffId: staff.id },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`staff-chip ${compact ? "compact" : ""} ${mismatch ? "mismatch" : ""} ${isLead ? "is-lead" : ""} ${unavailable ? "off" : ""}`}
      style={{ opacity: isDragging ? 0.4 : 1 }}
      title={
        mismatch
          ? `${staff.name} — not in assigned crew`
          : isLead
          ? `${staff.name} — crew lead`
          : staff.name
      }
    >
      <span className="avatar" style={{ background: staff.color }}>
        {initials(staff.name)}
        {isLead && (
          <span className="lead-marker" aria-hidden>
            <Icon name="star-filled" size={10} />
          </span>
        )}
      </span>
      <span className="name">
        {staff.name}
        {isLead && <span className="lead-pill">LEAD</span>}
        {unavailable && <span className="off-pill">OFF</span>}
      </span>
      {onToggleLead && (
        <button
          className={`chip-star ${isLead ? "active" : ""}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggleLead();
          }}
          aria-label={isLead ? "Remove as crew lead" : "Set as crew lead"}
          title={isLead ? "Remove as crew lead" : "Set as crew lead"}
        >
          <Icon name={isLead ? "star-filled" : "star"} size={13} />
        </button>
      )}
      {onRemove && (
        <button
          className="chip-x"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label="Remove"
        >
          <Icon name="close" size={12} />
        </button>
      )}
    </div>
  );
};
