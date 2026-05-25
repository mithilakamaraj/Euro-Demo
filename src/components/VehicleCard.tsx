import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import type { Vehicle } from "../types";
import { Icon } from "./Icon";

type Props = {
  vehicle: Vehicle;
  onUpdate: (patch: Partial<Vehicle>) => void;
  onRemove: () => void;
};

export const VehicleCard = ({ vehicle, onUpdate, onRemove }: Props) => {
  const [label, setLabel] = useState(vehicle.label);

  const drag = useDraggable({
    id: `vehicle-drag:${vehicle.id}`,
    data: { kind: "vehicle", vehicleId: vehicle.id },
  });

  return (
    <div
      ref={drag.setNodeRef}
      className="vehicle-card"
      style={{ opacity: drag.isDragging ? 0.5 : 1 }}
    >
      <div className="vehicle-head" {...drag.listeners} {...drag.attributes}>
        <Icon name="truck" size={14} className="vehicle-num-icon" />
        <span className="vehicle-num">#{vehicle.number}</span>
        <input
          className="vehicle-label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => onUpdate({ label: label.trim() })}
          onPointerDown={(e) => e.stopPropagation()}
          placeholder="Vehicle"
        />
        <button className="row-x" onClick={onRemove} aria-label="Remove vehicle">
          <Icon name="close" size={14} />
        </button>
      </div>
    </div>
  );
};
