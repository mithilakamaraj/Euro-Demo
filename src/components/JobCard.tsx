import { useState } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { Crew, Job, Staff, TaskType } from "../types";
import { TASK_TYPES } from "../types";
import { StaffAvatar } from "./StaffAvatar";
import { Icon } from "./Icon";
import { taskClass } from "../taskStyles";

type Props = {
  job: Job;
  crew: Crew | null;
  staffById: Record<string, Staff>;
  unavailableSet: Set<string>;
  onUpdate: (patch: Partial<Job>) => void;
  onRemove: () => void;
  onRemoveStaff: (staffId: string) => void;
  onUnassignCrew: () => void;
  onView: () => void;
};

export const JobCard = ({
  job, crew, staffById, unavailableSet,
  onUpdate, onRemove, onRemoveStaff, onUnassignCrew, onView,
}: Props) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    taskType: job.taskType,
    title: job.title,
    client: job.client,
    poNumber: job.poNumber,
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `job:${job.id}`,
    data: { kind: "job", jobId: job.id },
  });

  const drag = useDraggable({
    id: `job-drag:${job.id}`,
    data: { kind: "job", jobId: job.id },
  });

  const crewStaffIds = crew ? new Set(crew.staffIds) : new Set<string>();
  const mismatches = crew ? job.staffIds.filter((id) => !crewStaffIds.has(id)) : [];
  const offAssigned = job.staffIds.filter((id) => unavailableSet.has(id));

  const save = () => {
    onUpdate({
      taskType: draft.taskType,
      title: draft.title.trim(),
      client: draft.client.trim(),
      poNumber: draft.poNumber.trim(),
    });
    setEditing(false);
  };

  const cancel = () => {
    setDraft({
      taskType: job.taskType,
      title: job.title,
      client: job.client,
      poNumber: job.poNumber,
    });
    setEditing(false);
  };

  const startEdit = () => {
    setDraft({
      taskType: job.taskType,
      title: job.title,
      client: job.client,
      poNumber: job.poNumber,
    });
    setEditing(true);
  };

  return (
    <div
      ref={(node) => {
        setDropRef(node);
        drag.setNodeRef(node);
      }}
      className={`job-card ${isOver ? "over" : ""} ${mismatches.length ? "has-mismatch" : ""}`}
      style={{ opacity: drag.isDragging ? 0.5 : 1 }}
    >
      <div className="job-head" {...drag.listeners} {...drag.attributes}>
        <span className={taskClass(job.taskType)}>{job.taskType}</span>
        <span className="job-num">#{job.number}</span>
        <button
          className="job-title-btn"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onView(); }}
          title="View details"
        >
          {job.title || "(untitled)"}
        </button>
        <button
          className="row-x"
          onClick={(e) => { e.stopPropagation(); startEdit(); }}
          aria-label="Edit"
        >
          <Icon name="edit" size={13} />
        </button>
        <button className="row-x" onClick={onRemove} aria-label="Remove job">
          <Icon name="close" size={14} />
        </button>
      </div>

      {editing ? (
        <div className="job-edit" onPointerDown={(e) => e.stopPropagation()}>
          <label className="field">
            <span>Task</span>
            <select
              value={draft.taskType}
              onChange={(e) => setDraft({ ...draft, taskType: e.target.value as TaskType })}
            >
              {TASK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Description</span>
            <input
              value={draft.title}
              autoFocus
              placeholder="e.g. East wing scaffold - Level 3"
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Client</span>
            <input
              value={draft.client}
              placeholder="e.g. Acme Construction"
              onChange={(e) => setDraft({ ...draft, client: e.target.value })}
            />
          </label>
          <label className="field">
            <span>PO #</span>
            <input
              value={draft.poNumber}
              placeholder="e.g. PO-2026-0142"
              onChange={(e) => setDraft({ ...draft, poNumber: e.target.value })}
            />
          </label>
          <div className="edit-actions">
            <button className="btn ghost" type="button" onClick={cancel}>Cancel</button>
            <button className="btn primary" type="button" onClick={save}>Save</button>
          </div>
        </div>
      ) : (
        <>
          {(job.client || job.poNumber) && (
            <div className="job-meta">
              {job.client && (
                <div className="meta-row">
                  <span className="meta-label">Client</span>
                  <span className="meta-value">{job.client}</span>
                </div>
              )}
              {job.poNumber && (
                <div className="meta-row">
                  <span className="meta-label">PO #</span>
                  <span className="meta-value">{job.poNumber}</span>
                </div>
              )}
            </div>
          )}

          <div className="job-foot">
            <div className="job-foot-left">
              {crew ? (
                <div className="crew-tag">
                  <Icon name="users" size={12} />
                  <span>{crew.name}</span>
                  <button className="row-x" onClick={onUnassignCrew} aria-label="Unassign crew">
                    <Icon name="close" size={12} />
                  </button>
                </div>
              ) : (
                <span className="meta-muted">Unassigned</span>
              )}
              {mismatches.length > 0 && (
                <div className="warn tip-host" tabIndex={0}>
                  <Icon name="alert" size={12} />
                  <span>{mismatches.length} not in {crew?.name}</span>
                  <span className="tip" role="tooltip">
                    <span className="tip-head">Not in {crew?.name}</span>
                    <ul className="tip-list">
                      {mismatches.map((sid) => {
                        const s = staffById[sid];
                        if (!s) return null;
                        return (
                          <li key={sid}>
                            <span className="tip-dot" style={{ background: s.color }} />
                            <span>{s.name}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </span>
                </div>
              )}
              {offAssigned.length > 0 && (
                <div className="warn off-warn tip-host" tabIndex={0}>
                  <Icon name="moon" size={12} />
                  <span>{offAssigned.length} off today</span>
                  <span className="tip" role="tooltip">
                    <span className="tip-head">Off today</span>
                    <ul className="tip-list">
                      {offAssigned.map((sid) => {
                        const s = staffById[sid];
                        if (!s) return null;
                        return (
                          <li key={sid}>
                            <span className="tip-dot" style={{ background: s.color }} />
                            <span>{s.name}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </span>
                </div>
              )}
            </div>
            {job.staffIds.length > 0 && (
              <div className="avatar-stack">
                {job.staffIds.slice(0, 6).map((sid) => {
                  const s = staffById[sid];
                  if (!s) return null;
                  return (
                    <StaffAvatar
                      key={sid}
                      staff={s}
                      dragId={`staff-in:job:${job.id}:${sid}`}
                      isLead={crew?.leadId === sid}
                      mismatch={crew ? !crewStaffIds.has(sid) : false}
                      unavailable={unavailableSet.has(sid)}
                      onRemove={() => onRemoveStaff(sid)}
                    />
                  );
                })}
                {job.staffIds.length > 6 && (
                  <span className="avatar-overflow">+{job.staffIds.length - 6}</span>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
