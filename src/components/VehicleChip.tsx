import { useDraggable } from "@dnd-kit/core";
import type { Vehicle } from "../types";
import { Icon } from "./Icon";

type Props = {
  vehicle: Vehicle;
  onUnassign: () => void;
};

export const VehicleChip = ({ vehicle, onUnassign }: Props) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `vehicle-drag:${vehicle.id}`,
    data: { kind: "vehicle", vehicleId: vehicle.id },
  });

  return (
    <span
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="vehicle-chip"
      style={{ opacity: isDragging ? 0.4 : 1 }}
      title={vehicle.label || `Vehicle ${vehicle.number}`}
    >
      <Icon name="truck" size={14} className="vehicle-chip-icon" />
      <span className="vehicle-chip-num">#{vehicle.number}</span>
      {vehicle.label && <span className="vehicle-chip-label">{vehicle.label}</span>}
      <button
        className="chip-x"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onUnassign(); }}
        aria-label="Unassign vehicle"
      >
        <Icon name="close" size={12} />
      </button>
    </span>
  );
};
