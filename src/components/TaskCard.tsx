import React from "react";
import { Task } from "../types";

interface Props {
    task: Task;
    onEdit: () => void;
    onDelete: () => void;
    canEdit: boolean;
    onComments?: () => void;
}

const priorityClasses: Record<string, string> = {
    alta: "badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-25",
    media: "badge bg-warning bg-opacity-25 text-warning border border-warning border-opacity-25",
    baja: "badge bg-success bg-opacity-25 text-success border border-success border-opacity-25",
};

const formatMinutes = (mins?: number | null) => {
    if (!mins && mins !== 0) return null;
    const m = Math.max(0, Math.floor(mins || 0));
    const h = Math.floor(m / 60);
    const r = m % 60;
    if (h === 0 && r === 0) return "0 min";
    if (h === 0) return `${r} min`;
    if (r === 0) return `${h} h`;
    return `${h} h ${r} min`;
};

const TaskCard: React.FC<Props> = ({ task, onEdit, onDelete, canEdit, onComments }) => {
    const daysUntil = (iso?: string | null) => {
        if (!iso) return null;
        try {
            const target = new Date(String(iso));
            const today = new Date();
            const t = new Date(target.getFullYear(), target.getMonth(), target.getDate());
            const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const msPerDay = 1000 * 60 * 60 * 24;
            const diff = Math.ceil((t.getTime() - now.getTime()) / msPerDay);
            return diff;
        } catch {
            return null;
        }
    };

    const dueInDays = daysUntil(task.dueDate ?? null);
    const isDueSoon = typeof dueInDays === 'number' && dueInDays >= 0 && dueInDays <= 7;

    return (
        <div className="card shadow-sm border-0 rounded-3 mb-3 position-relative">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title text-truncate fw-semibold mb-0">{task.title}</h5>
                    {canEdit && (
                        <button
                            onClick={(e) => { e.stopPropagation(); onDelete(); }}
                            className="btn btn-sm btn-outline-danger border-0"
                            title="Eliminar tarea"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <p className="card-text text-muted small mb-1">{task.description || "Sin descripción"}</p>

                {task.timeSpentMinutes != null && (
                    <p className="card-text small text-muted mb-2">Tiempo: {formatMinutes(task.timeSpentMinutes)}</p>
                )}

                <div className="d-flex justify-content-between align-items-center">
                    <span className={priorityClasses[task.priority] || "badge bg-secondary"}>{task.priority}</span>

                    <div>
                        {canEdit && (
                            <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="btn btn-sm btn-link text-primary p-0 me-2">
                                Editar
                            </button>
                        )}

                        <button onClick={(e) => { e.stopPropagation(); onComments && onComments(); }} className="btn btn-sm btn-link text-secondary p-0">
                            Comentarios{task.comments && task.comments.length ? ` (${task.comments.length})` : ''}
                        </button>
                    </div>
                </div>

                {isDueSoon && (
                    <div className="task-due-alert d-inline-flex align-items-center" title={`Quedan ${dueInDays} día(s)`} style={{ position: 'absolute', right: 12, bottom: 12 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 6.5a1 1 0 011 1v4a1 1 0 11-2 0v-4a1 1 0 011-1zm0 8a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" fill="currentColor" />
                        </svg>
                        <span className="ms-1">{dueInDays === 0 ? 'Hoy' : dueInDays === 1 ? '1 día' : `${dueInDays} días`}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskCard;
