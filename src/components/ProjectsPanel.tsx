import React, { useState } from "react";
import { Project, User } from "../types";
import { uid, getAllUsers } from "../utils";

interface ProjectsPanelProps {
    projects: Project[];
    onCreate: (p: Project) => void;
    onDelete: (id: string) => void;
    onSelect: (id: string) => void;
    onSaveProject: (p: Project) => void;
    selectedId: string | null;
    currentUserEmail: string;
}

export default function ProjectsPanel({
                                          projects,
                                          onCreate,
                                          onDelete,
                                          onSelect,
                                          onSaveProject,
                                          selectedId,
                                          currentUserEmail,
                                      }: ProjectsPanelProps) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [color, setColor] = useState("#60a5fa");
    const [description, setDescription] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

    // 🔍 Asegurar que getAllUsers devuelve usuarios válidos
    const allUsers: User[] = (getAllUsers() || []).filter(
        (u: User) => typeof u.email === "string" && u.email !== currentUserEmail
    );

    function toggleMember(email: string) {
        setSelectedMembers((prev) =>
            prev.includes(email)
                ? prev.filter((e) => e !== email)
                : [...prev, email]
        );
    }

    function handleCreate() {
        const p: Project = {
            id: uid(),
            name: name || `Proyecto ${projects.length + 1}`,
            description,
            color,
            endDate: endDate || null,
            owner: currentUserEmail,
            members: selectedMembers,
            states: [
                { id: uid(), title: "Por hacer" },
                { id: uid(), title: "En progreso" },
                { id: uid(), title: "Testeo" },
                { id: uid(), title: "Terminado" },
            ],
            columnsBg: {},
            tasks: [],
        };

        onCreate(p);
        setOpen(false);
        setName("");
        setDescription("");
        setSelectedMembers([]);
    }

    return (
        <aside className="border rounded p-3">
            <div className="flex justify-between items-center">
                <h2 className="font-semibold">Proyectos</h2>
                <button
                    className="px-2 py-1 border rounded"
                    onClick={() => setOpen((v) => !v)}
                >
                    Nuevo
                </button>
            </div>

            {open && (
                <div className="mt-3 space-y-2">
                    <input
                        className="w-full p-2 border rounded"
                        placeholder="Nombre"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <textarea
                        className="w-full p-2 border rounded"
                        placeholder="Descripción"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <div className="flex gap-2">
                        <input
                            type="color"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                        />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>

                    {/* 🧩 Selector de miembros */}
                    <div>
                        <p className="font-medium mb-1 text-sm">
                            Invitar usuarios:
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {allUsers.length > 0 ? (
                                allUsers.map((u) => (
                                    <label
                                        key={u.email}
                                        className="flex items-center gap-1 border px-2 py-1 rounded cursor-pointer text-sm"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedMembers.includes(u.email)}
                                            onChange={() => toggleMember(u.email)}
                                        />
                                        {u.email || "Usuario sin email"}
                                    </label>
                                ))
                            ) : (
                                <p className="text-gray-500 text-sm">
                                    No hay otros usuarios registrados.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            className="px-3 py-1 border rounded"
                            onClick={handleCreate}
                        >
                            Crear
                        </button>
                        <button
                            className="px-3 py-1 border rounded"
                            onClick={() => setOpen(false)}
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            )}

            <ul className="mt-4 space-y-2">
                {projects.map((p) => (
                    <li
                        key={p.id}
                        className={`p-2 rounded cursor-pointer border ${
                            selectedId === p.id ? "ring-2" : ""
                        }`}
                        onClick={() => onSelect(p.id)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div
                                    style={{
                                        width: 14,
                                        height: 14,
                                        background: p.color,
                                    }}
                                    className="rounded"
                                />
                                <div>
                                    <div className="font-medium">{p.name}</div>
                                    {p.description && (
                                        <div className="text-sm text-gray-500">
                                            {p.description}
                                        </div>
                                    )}
                                    <div className="text-xs text-gray-400">
                                        Creador: {p.owner}
                                    </div>
                                </div>
                            </div>

                            {/* Solo el creador puede eliminar */}
                            {p.owner === currentUserEmail && (
                                <button
                                    className="px-2 py-1 text-sm border rounded"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(p.id);
                                    }}
                                >
                                    Eliminar
                                </button>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </aside>
    );
}
