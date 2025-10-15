import React, { useState } from "react";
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

    const handleSave = () => {
        const cleaned: Task = {
            ...task,
            title: title.trim(),
            description: description ?? "",
            dueDate: deadline ?? null,
            priority,
            assignee: assignee ? normalize(assignee) : null,
        };
        onSave(cleaned);
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-2xl w-[420px] shadow-2xl border border-gray-200 animate-fade-in">
                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                    ✏️ Editar tarea
                </h2>

                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Título</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Descripción</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Fecha límite</label>
                        <input
                            type="date"
                            value={deadline ? String(deadline).split("T")[0] : ""}
                            onChange={(e) => setDeadline(e.target.value || null)}
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Prioridad</label>
                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value as any)}
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                        >
                            <option value="alta">Alta</option>
                            <option value="media">Media</option>
                            <option value="baja">Baja</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Asignar a</label>
                        <select
                            value={assignee ?? ""}
                            onChange={(e) => setAssignee(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
                        >
                            <option value="">Sin asignar</option>
                            {members.map((m) => (
                                <option key={m} value={m}>
                                    {m}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className="btn fw-semibold text-white px-4 shadow"
                        style={{
                            background: "linear-gradient(90deg, #16a34a, #15803d)", // verde esmeralda
                            border: "none",
                        }}
                    >
                        💾 Guardar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TaskEditorModal;
