import { useEffect, useState } from "react";
import type { Crew, Job, Staff, TaskType } from "../types";
import { TASK_TYPES } from "../types";
import { Icon } from "./Icon";
import { taskClass } from "../taskStyles";
import { initials } from "../utils";

type Props = {
  job: Job;
  crew: Crew | null;
  staffById: Record<string, Staff>;
  unavailableSet: Set<string>;
  onUpdate: (patch: Partial<Job>) => void;
  onRemove: () => void;
  onClose: () => void;
};

export const JobDetailsModal = ({
  job, crew, staffById, unavailableSet, onUpdate, onRemove, onClose,
}: Props) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    taskType: job.taskType,
    title: job.title,
    client: job.client,
    poNumber: job.poNumber,
  });

  useEffect(() => {
    setDraft({
      taskType: job.taskType,
      title: job.title,
      client: job.client,
      poNumber: job.poNumber,
    });
  }, [job.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = () => {
    onUpdate({
      taskType: draft.taskType,
      title: draft.title.trim(),
      client: draft.client.trim(),
      poNumber: draft.poNumber.trim(),
    });
    setEditing(false);
  };

  const crewStaffIds = crew ? new Set(crew.staffIds) : new Set<string>();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title-row">
            <span className={taskClass(job.taskType)}>{job.taskType}</span>
            <span className="job-num">#{job.number}</span>
            <h2 className="modal-title">{job.title || "(untitled)"}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        <div className="modal-body">
          {editing ? (
            <div className="job-edit">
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
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Client</span>
                <input
                  value={draft.client}
                  onChange={(e) => setDraft({ ...draft, client: e.target.value })}
                />
              </label>
              <label className="field">
                <span>PO #</span>
                <input
                  value={draft.poNumber}
                  onChange={(e) => setDraft({ ...draft, poNumber: e.target.value })}
                />
              </label>
              <div className="edit-actions">
                <button className="btn ghost" type="button" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn primary" type="button" onClick={save}>Save</button>
              </div>
            </div>
          ) : (
            <>
              <dl className="detail-grid">
                <dt>Client</dt>
                <dd>{job.client || <em>—</em>}</dd>
                <dt>PO #</dt>
                <dd>{job.poNumber || <em>—</em>}</dd>
                <dt>Crew</dt>
                <dd>
                  {crew ? (
                    <span className="crew-tag">
                      <Icon name="users" size={12} />
                      {crew.name}
                    </span>
                  ) : <em>Unassigned</em>}
                </dd>
                {crew?.leadId && staffById[crew.leadId] && (
                  <>
                    <dt>Lead</dt>
                    <dd>
                      <span className="lead-name">
                        <Icon name="star-filled" size={12} />
                        {staffById[crew.leadId].name}
                      </span>
                    </dd>
                  </>
                )}
              </dl>

              <div className="detail-section">
                <h4>Staff ({job.staffIds.length})</h4>
                {job.staffIds.length === 0 ? (
                  <p className="meta-muted">No staff on this job yet.</p>
                ) : (
                  <ul className="staff-list">
                    {job.staffIds.map((sid) => {
                      const s = staffById[sid];
                      if (!s) return null;
                      const mismatch = crew ? !crewStaffIds.has(sid) : false;
                      const isLead = crew?.leadId === sid;
                      const off = unavailableSet.has(sid);
                      return (
                        <li
                          key={sid}
                          className={`staff-list-row ${mismatch ? "mismatch" : ""} ${off ? "off" : ""}`}
                        >
                          <span className="avatar" style={{ background: s.color }}>
                            {initials(s.name)}
                          </span>
                          <span className="name">{s.name}</span>
                          {isLead && <span className="lead-pill">LEAD</span>}
                          {off && <span className="off-pill">OFF</span>}
                          {mismatch && (
                            <span className="warn-inline">
                              <Icon name="alert" size={11} />
                              not in {crew?.name}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

        {!editing && (
          <div className="modal-foot">
            <button className="btn ghost danger" onClick={() => { onRemove(); onClose(); }}>
              Delete job
            </button>
            <button className="btn primary" onClick={() => setEditing(true)}>
              <Icon name="edit" size={13} />
              Edit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
