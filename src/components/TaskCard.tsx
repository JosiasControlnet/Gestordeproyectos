import React from "react";
import { Task } from "../types";

interface Props {
    task: Task;
    onEdit: () => void;
    onDelete: () => void;
    canEdit: boolean;
}

const priorityClasses: Record<string, string> = {
    alta: "badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-25",
    media: "badge bg-warning bg-opacity-25 text-warning border border-warning border-opacity-25",
    baja: "badge bg-success bg-opacity-25 text-success border border-success border-opacity-25",
};

const TaskCard: React.FC<Props> = ({ task, onEdit, onDelete, canEdit }) => {
    return (
        <div className="card shadow-sm border-0 rounded-3 mb-3">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title text-truncate fw-semibold mb-0">{task.title}</h5>
                    {canEdit && (
                        <button
                            onClick={onDelete}
                            className="btn btn-sm btn-outline-danger border-0"
                            title="Eliminar tarea"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <p className="card-text text-muted small mb-3">
                    {task.description || "Sin descripción"}
                </p>

                <div className="d-flex justify-content-between align-items-center">
          <span className={priorityClasses[task.priority] || "badge bg-secondary"}>
            {task.priority}
          </span>

                    {canEdit && (
                        <button onClick={onEdit} className="btn btn-sm btn-link text-primary p-0">
                            ✏️ Editar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaskCard;
