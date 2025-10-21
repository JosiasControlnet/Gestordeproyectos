import React, { useState, useRef, useEffect } from "react";
import { Task } from "../types";

interface Props {
    task: Task;
    onClose: () => void;
    onSave: (t: Task) => void;
    members?: string[];
}

const normalize = (s?: string) => (s || "").trim().toLowerCase();

const TaskEditorModal: React.FC<Props> = ({ task, onClose, onSave, members = [] }) => {
    const [title, setTitle] = useState(task.title || "");
    const [description, setDescription] = useState(task.description || "");
    const [deadline, setDeadline] = useState<string | null>(task.dueDate ?? null);
    const [priority, setPriority] = useState<Task["priority"]>(task.priority || "media");
    const [assignee, setAssignee] = useState<string | "">(task.assignee ?? "");

    const inputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {

        inputRef.current?.focus();

        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [onClose]);

    const handleSave = () => {
        const cleaned: Task = {
            ...task,
            title: title.trim(),
            description: description ?? "",
            dueDate: deadline ?? null,
            priority,
            assignee: assignee ? normalize(assignee) : null,
            comments: task.comments || [],
        };
        onSave(cleaned);
    };

    const onBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
    };

    return (
        <div
            onClick={onBackdropClick}
            style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1050,
                WebkitBackdropFilter: "blur(4px)",
                backdropFilter: "blur(4px)",
                padding: "1rem",
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                className="bg-white"
                style={{
                    width: 420,
                    maxWidth: "100%",
                    borderRadius: 12,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                    padding: "1.25rem",
                }}
            >
                <h2 className="h5 mb-3">Editar tarea</h2>

                <div className="mb-3">
                    <label className="form-label">Título</label>
                    <input
                        ref={inputRef}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="form-control"
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Descripción</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="form-control"
                        rows={3}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Fecha límite</label>
                    <input
                        type="date"
                        value={deadline ? String(deadline).split("T")[0] : ""}
                        onChange={(e) => setDeadline(e.target.value || null)}
                        className="form-control"
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Prioridad</label>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as any)}
                        className="form-select"
                    >
                        <option value="alta">Alta</option>
                        <option value="media">Media</option>
                        <option value="baja">Baja</option>
                    </select>
                </div>

                <div className="mb-3">
                    <label className="form-label">Asignar a</label>
                    <select
                        value={assignee ?? ""}
                        onChange={(e) => setAssignee(e.target.value)}
                        className="form-select"
                    >
                        <option value="">Sin asignar</option>
                        {members.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-3">
                    <button onClick={onClose} type="button" className="btn btn-outline-secondary me-2">
                        Cancelar
                    </button>
                    <button type="button" onClick={handleSave} className="btn btn-success">
                        Guardar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaskEditorModal;
