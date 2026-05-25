import { useDraggable } from "@dnd-kit/core";
import type { Staff } from "../types";
import { initials } from "../utils";

type Props = {
  staff: Staff;
  dragId: string;
  mismatch?: boolean;
  isLead?: boolean;
  unavailable?: boolean;
  onRemove?: () => void;
};

export const StaffAvatar = ({
  staff, dragId, mismatch, isLead, unavailable, onRemove,
}: Props) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId,
    data: { kind: "staff", staffId: staff.id },
  });

  const title =
    `${staff.name}` +
    (isLead ? " (lead)" : "") +
    (unavailable ? " — off today" : "") +
    (mismatch ? " — not in crew" : "");

  return (
    <span
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`staff-avatar ${mismatch ? "mismatch" : ""} ${isLead ? "is-lead" : ""} ${unavailable ? "off" : ""}`}
      style={{ opacity: isDragging ? 0.4 : unavailable ? 0.55 : 1, background: staff.color }}
      title={title}
    >
      {initials(staff.name)}
      {onRemove && (
        <button
          className="avatar-x"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Remove ${staff.name}`}
        >
          ×
        </button>
      )}
    </span>
  );
};
