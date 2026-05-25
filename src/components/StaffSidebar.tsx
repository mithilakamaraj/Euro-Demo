import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { Staff } from "../types";
import { StaffChip } from "./StaffChip";
import { Icon } from "./Icon";

type Props = {
  staff: Staff[];
  crewsByStaff: Record<string, { id: string; name: string }[]>;
  unavailableSet: Set<string>;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onToggleAvailability: (id: string) => void;
  onHighlightCrews: (crewIds: string[] | null) => void;
};

const StaffRow = ({
  s, off, crews, onRemove, onToggleAvailability, onHighlightCrews,
}: {
  s: Staff;
  off: boolean;
  crews: { id: string; name: string }[];
  onRemove: (id: string) => void;
  onToggleAvailability: (id: string) => void;
  onHighlightCrews: (ids: string[] | null) => void;
}) => {
  const multi = crews.length > 1;
  return (
    <div className={`sidebar-row ${off ? "off" : ""}`}>
      <StaffChip staff={s} dragId={`staff:${s.id}`} unavailable={off} />
      {multi && (
        <span
          className="multi-badge"
          title={`In ${crews.length} crews: ${crews.map((c) => c.name).join(", ")}`}
          onMouseEnter={() => onHighlightCrews(crews.map((c) => c.id))}
          onMouseLeave={() => onHighlightCrews(null)}
        >
          {crews.length}
        </span>
      )}
      <button
        className={`row-toggle ${off ? "active" : ""}`}
        onClick={() => onToggleAvailability(s.id)}
        aria-label={off ? `Mark ${s.name} available` : `Mark ${s.name} unavailable`}
        title={off ? "Mark available" : "Mark unavailable today"}
      >
        <Icon name={off ? "sun" : "moon"} size={13} />
      </button>
      <button
        className="row-x"
        onClick={() => onRemove(s.id)}
        aria-label="Remove staff"
      >
        <Icon name="close" size={13} />
      </button>
    </div>
  );
};

const Zone = ({
  id, children, className,
}: { id: string; children: React.ReactNode; className?: string }) => {
  const { setNodeRef, isOver } = useDroppable({ id, data: { kind: id } });
  return (
    <div ref={setNodeRef} className={`${className ?? ""} ${isOver ? "over" : ""}`}>
      {children}
    </div>
  );
};

export const StaffSidebar = ({
  staff, crewsByStaff, unavailableSet,
  onAdd, onRemove, onToggleAvailability, onHighlightCrews,
}: Props) => {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed) {
      onAdd(trimmed);
      setName("");
      setAdding(false);
    }
  };

  const available = staff.filter((s) => !unavailableSet.has(s.id));
  const off = staff.filter((s) => unavailableSet.has(s.id));

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <Icon name="users" size={12} />
        <span>STAFF</span>
        <span className="count">{available.length}</span>
      </div>

      <Zone id="staff-available" className="sidebar-list">
        {available.map((s) => (
          <StaffRow
            key={s.id}
            s={s}
            off={false}
            crews={crewsByStaff[s.id] ?? []}
            onRemove={onRemove}
            onToggleAvailability={onToggleAvailability}
            onHighlightCrews={onHighlightCrews}
          />
        ))}
      </Zone>

      {adding ? (
        <div className="add-row">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") setAdding(false);
            }}
            placeholder="Staff name"
          />
          <button onClick={submit}>Add</button>
        </div>
      ) : (
        <button className="add-btn" onClick={() => setAdding(true)}>
          <Icon name="plus" size={13} />
          Add staff
        </button>
      )}

      <div className="off-section">
        <div className="sidebar-head off-head">
          <Icon name="moon" size={12} />
          <span>OFF TODAY</span>
          <span className="count">{off.length}</span>
        </div>
        <Zone id="staff-off" className="off-list">
          {off.length === 0 ? (
            <div className="off-empty">Drag staff here or tap the moon icon</div>
          ) : (
            off.map((s) => (
              <StaffRow
                key={s.id}
                s={s}
                off
                crews={crewsByStaff[s.id] ?? []}
                onRemove={onRemove}
                onToggleAvailability={onToggleAvailability}
                onHighlightCrews={onHighlightCrews}
              />
            ))
          )}
        </Zone>
      </div>
    </aside>
  );
};
