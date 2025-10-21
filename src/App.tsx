import React, { useMemo, useState, useEffect } from "react";
    import Board from "./components/Board";
    import { AppData, Project, Task } from "./types";
    import { getAllUsers } from "./utils";
    import { useLocalStorage } from "./hooks/useLocalStorage";
    import { logoutUser } from "./utils/auth";
    import { useNavigate } from "react-router-dom";
    import "./styles/app.css";

    const DEFAULT: AppData = { projects: [], theme: "light" };
    const normalize = (s?: string | null) => (s || "").toString().trim().toLowerCase();

    interface AppProps {
        userEmail: string;
    }

    export default function App({ userEmail }: AppProps) {
        const navigate = useNavigate();
        const normalizedUserEmail = normalize(userEmail);
        const storageKey = `gestor:data:${normalizedUserEmail}`;

        const [data, setData] = useLocalStorage<AppData>(storageKey, DEFAULT);
        const [selectedProjectId, setSelectedProjectId] = useLocalStorage<string | null>(
            `gestor:selected:${normalizedUserEmail}`,
            null
        );
        const [lastUpdate, setLastUpdate] = useState(Date.now());
        const [theme, setTheme] = useState<"light" | "dark">(data.theme || "light");

        useEffect(() => {
            document.documentElement.setAttribute("data-theme", theme);
            setData((prev) => ({ ...prev, theme }));
            try {

                localStorage.setItem('gestor:theme', theme);
            } catch (e) {

            }
        }, [theme]);


        const readAppDataFor = (email: string): AppData => {
            const raw = localStorage.getItem(`gestor:data:${normalize(email)}`);
            if (!raw) return { projects: [], theme: "light" };
            try { return JSON.parse(raw) as AppData; } catch { return { projects: [], theme: "light" }; }
        };
        const writeAppDataFor = (email: string, appData: AppData) => {
            localStorage.setItem(`gestor:data:${normalize(email)}`, JSON.stringify(appData));
        };


        const createProject = (p: Project) => {
            const owner = normalize(p.owner || normalizedUserEmail);
            const ownerData = readAppDataFor(owner);
            ownerData.projects = [...(ownerData.projects || []), p];
            writeAppDataFor(owner, ownerData);
            setLastUpdate(Date.now());
            setSelectedProjectId(p.id);
        };

        const saveProject = (p: Project) => {
            const owner = normalize(p.owner || normalizedUserEmail);
            const ownerData = readAppDataFor(owner);
            ownerData.projects = [...(ownerData.projects || []).filter((pr) => pr.id !== p.id), p];
            writeAppDataFor(owner, ownerData);
            setLastUpdate(Date.now());
        };

        const deleteProject = (id: string) => {
            const allUserEmails = (getAllUsers() || []).map((u) => u.email);
            for (const email of allUserEmails) {
                const ownerData = readAppDataFor(email);
                ownerData.projects = ownerData.projects.filter((p) => p.id !== id);
                writeAppDataFor(email, ownerData);
            }
            setLastUpdate(Date.now());
            if (selectedProjectId === id) setSelectedProjectId(null);
        };


        const visibleProjects = useMemo(() => {
            const allUserEmails = (getAllUsers() || []).map((u) => u.email);
            const allProjects: Project[] = [];
            for (const email of allUserEmails) {
                const stored = readAppDataFor(email);
                allProjects.push(...(stored.projects || []));
            }
            return allProjects.filter((p) => {
                const owner = normalize(p.owner);
                const members = (p.members || []).map((m) => normalize(m));
                return owner === normalizedUserEmail || members.includes(normalizedUserEmail);
            });
        }, [normalizedUserEmail, lastUpdate]);

        const selectedProject = useMemo(
            () => visibleProjects.find((p) => p.id === selectedProjectId) ?? null,
            [visibleProjects, selectedProjectId]
        );
        const canEditSelectedProject = !!selectedProject && normalize(selectedProject.owner) === normalizedUserEmail;

        // --------------------------
        // Topbar (titulo + tema + logout)
        // --------------------------
        const handleLogout = () => {
            logoutUser();
            navigate("/login");
        };

        const Topbar: React.FC = () => (

            <div className="topbar">
                <div className="topbar-left">
                    <h2>Gestor de proyectos</h2>
                    <div className="welcome-text">{userEmail ? `Bienvenido, ${userEmail}` : null}</div>
                </div>
                <div className="topbar-actions">
                    <TopbarThemeButton />
                    <button onClick={handleLogout} className="logout-button">
                        Cerrar sesión
                    </button>
                </div>
            </div>
        );


        const TopbarThemeButton: React.FC = () => {
            const [rotating, setRotating] = useState(false);
            const handleClick = () => {
                setRotating(true);
                setTheme((t) => (t === "light" ? "dark" : "light"));

                window.setTimeout(() => setRotating(false), 380);
            };
            return (
                <button
                    className={`theme-btn${rotating ? ' rotating' : ''}`}
                    onClick={handleClick}
                    title={theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
                    aria-label="Cambiar tema"
                    aria-pressed={theme === 'dark'}
                >
                    {theme === "light" ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                            <path d="M21 12.79A9 9 0 0111.21 3 7 7 0 0012 21a9 9 0 009-8.21z" fill="currentColor" />
                        </svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                            <path d="M6.76 4.84l-1.8-1.79L3.17 4.83l1.79 1.8 1.8-1.79zM1 13h3v-2H1v2zm10-9h2V1h-2v3zm7.03 1.02l1.79-1.8-1.79-1.79-1.8 1.79 1.8 1.8zM17.24 19.16l1.8 1.79 1.79-1.79-1.79-1.8-1.8 1.8zM21 11v2h3v-2h-3zM12 7a5 5 0 100 10 5 5 0 000-10zm-7.24 4.16l-1.8 1.79L3.17 17.17l1.79-1.8-1.8-1.79z" fill="currentColor" />
                        </svg>
                    )}
                </button>
            );
        };

        // --------------------------
        // ProjectsPanel (internal)
        // --------------------------
        const ProjectsPanel: React.FC = () => {
            const [open, setOpen] = useState(false);
            const [name, setName] = useState("");
            const [color, setColor] = useState("#60a5fa");
            const [description, setDescription] = useState("");
            const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
            const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

            // Import states
            const [openImport, setOpenImport] = useState(false);
            const [importText, setImportText] = useState("");
            const [importError, setImportError] = useState<string | null>(null);

            const allUsers = (getAllUsers() || []).map((u) => u.email);

            function toggleMember(email: string) {
                setSelectedMembers((prev) => (prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]));
            }

            const clearForm = () => {
                setName("");
                setDescription("");
                setColor("#60a5fa");
                setSelectedMembers([]);
                setEditingProjectId(null);
            };

            const handleCreateOrSave = () => {
                if (!name.trim()) return;
                if (editingProjectId) {
                    const existing = visibleProjects.find((p) => p.id === editingProjectId);
                    if (!existing) return;
                    const updated: Project = {
                        ...existing,
                        name: name.trim(),
                        description: description.trim(),
                        color,
                        members: selectedMembers,
                    };
                    saveProject(updated);
                    setOpen(false);
                    clearForm();
                    setSelectedProjectId(updated.id);
                } else {
                    const states = [
                        { id: crypto.randomUUID(), title: "Por hacer" },
                        { id: crypto.randomUUID(), title: "En progreso" },
                        { id: crypto.randomUUID(), title: "Testeo" },
                        { id: crypto.randomUUID(), title: "Terminado" },
                    ];

                    const columnsBg = Object.fromEntries(states.map(s => [s.id, "#000"]));

                    const p: Project = {
                        id: crypto.randomUUID(),
                        name: name.trim(),
                        description: description.trim(),
                        color,
                        owner: normalizedUserEmail,
                        members: selectedMembers,
                        endDate: null,
                        states,
                        columnsBg,
                        tasks: [],
                    };
                    createProject(p);
                    setOpen(false);
                    clearForm();
                }
            };

            // Normaliza/importa y guarda proyectos desde un string JSON
            const importFromString = (text: string) => {
                setImportError(null);
                let parsed: any;
                try {
                    parsed = JSON.parse(text);
                } catch (err: any) {
                    setImportError("JSON inválido: " + (err?.message || "error de parseo"));
                    return;
                }

                let list: Project[] = [];
                if (Array.isArray(parsed)) {
                    list = parsed;
                } else if (parsed && typeof parsed === "object" && Array.isArray(parsed.projects)) {
                    list = parsed.projects;
                } else if (parsed && typeof parsed === "object") {
                    list = [parsed];
                } else {
                    setImportError("Formato JSON no reconocido. Debe ser un proyecto, array de proyectos o un objeto con key 'projects'.");
                    return;
                }

                // normalizar cada proyecto y guardarlo
                for (const raw of list) {
                    try {
                        const proj: Project = { ...raw } as Project;

                        // asegurar id
                        if (!proj.id) proj.id = crypto.randomUUID();

                        // owner por defecto al usuario actual si no viene
                        if (!proj.owner) proj.owner = normalizedUserEmail;

                        // asegurar campos básicos
                        proj.name = proj.name || (proj.id ? `Proyecto ${proj.id}` : "Proyecto importado");
                        proj.color = proj.color || "#60a5fa";
                        proj.columnsBg = proj.columnsBg || {};
                        proj.tasks = proj.tasks || [];

                        // asegurar estados
                        if (!Array.isArray(proj.states) || proj.states.length === 0) {
                            proj.states = [
                                { id: crypto.randomUUID(), title: "Por hacer" },
                                { id: crypto.randomUUID(), title: "En progreso" },
                                { id: crypto.randomUUID(), title: "Testeo" },
                                { id: crypto.randomUUID(), title: "Terminado" },
                            ];
                        } else {
                            // asegurar ids en states
                            proj.states = proj.states.map((s: any) => ({ id: s.id || crypto.randomUUID(), title: s.title || "Estado" }));
                        }

                        // asegurar columnsBg por cada estado (por defecto negro)
                        proj.columnsBg = proj.columnsBg || Object.fromEntries((proj.states || []).map((s: any) => [s.id, "#000"]));

                        // asegurar que las tasks referencien un stateId existente
                        const stateIds = new Set(proj.states.map((s) => s.id));
                        proj.tasks = (proj.tasks || []).map((t: any, idx: number) => {
                            const nt: any = { ...t };
                            if (!nt.id) nt.id = crypto.randomUUID();
                            if (!nt.createdAt) nt.createdAt = new Date().toISOString();
                            if (!nt.stateId || !stateIds.has(nt.stateId)) nt.stateId = proj.states[0].id;
                            nt.order = nt.order ?? idx;
                            nt.comments = nt.comments || [];
                            return nt as Task;
                        });

                        // Guardar: si ya existe un proyecto con esa id para ese owner, actualizar; si no, crear.
                        const ownerNorm = normalize(proj.owner);
                        const existingForOwner = readAppDataFor(ownerNorm).projects || [];
                        const exists = existingForOwner.some((p) => p.id === proj.id);
                        if (exists) {
                            // actualizar
                            saveProject(proj);
                        } else {
                            createProject(proj);
                        }
                    } catch (err: any) {
                        console.warn("Error importando proyecto:", err);
                    }
                }

                // limpiar y cerrar
                setImportText("");
                setOpenImport(false);
            };

            const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
                const f = e.target.files && e.target.files[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => {
                    const txt = String(reader.result || "");
                    importFromString(txt);
                };
                reader.readAsText(f);
                // limpiar el input
                e.currentTarget.value = "";
            };

            return (
                <aside className="projects-panel">
                    <div className="panel-header">
                        <h2>Proyectos</h2>
                        <div className="panel-actions">
                            <button className="btn small" onClick={() => { if (open) { setOpen(false); clearForm(); } else { setOpen(true); clearForm(); } }}>{open ? "Cancelar" : "Nuevo"}</button>
                            <button className="btn small" onClick={() => setOpenImport((v) => !v)} style={{ marginLeft: 8 }}>{openImport ? "Cerrar import" : "Importar JSON"}</button>
                        </div>
                    </div>

                    {open && (
                        <div className="panel-form">
                            <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
                            <textarea placeholder="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} />
                            <div className="form-row">
                                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                            </div>
                            <div className="form-row members-row">
                                <div>Invitar:</div>
                                <div className="members-list">
                                    {allUsers.length ? (
                                        allUsers.map((email) => (
                                            <label key={email} className="member-label">
                                                <input type="checkbox" checked={selectedMembers.includes(email)} onChange={() => toggleMember(email)} />
                                                <span>{email}</span>
                                            </label>
                                        ))
                                    ) : (
                                        <div className="muted">No hay otros usuarios</div>
                                    )}
                                </div>
                            </div>
                            <div className="form-row">
                                <button className="btn primary" onClick={handleCreateOrSave}>{editingProjectId ? "Guardar" : "Crear"}</button>
                                <button className="btn" onClick={() => { setOpen(false); clearForm(); }} style={{ marginLeft: 8 }}>Cancelar</button>
                            </div>
                        </div>
                    )}

                    {openImport && (
                        <div className="panel-form">
                            <div style={{ marginBottom: 8 }}>
                                <input type="file" accept="application/json" onChange={handleFileInput} />
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <textarea placeholder="Pega aquí un JSON de proyecto o de app (projects)" value={importText} onChange={(e) => setImportText(e.target.value)} style={{ width: '100%', minHeight: 120 }} />
                            </div>
                            {importError && <div style={{ color: 'red', marginBottom: 8 }}>{importError}</div>}
                            <div className="form-row">
                                <button className="btn primary" onClick={() => importFromString(importText)}>Importar</button>
                                <button className="btn" onClick={() => { setOpenImport(false); setImportText(""); setImportError(null); }} style={{ marginLeft: 8 }}>Cancelar</button>
                            </div>
                        </div>
                    )}

                    <ul className="projects-list">
                        {visibleProjects.map((p) => (
                            <li
                                key={p.id}
                                className={`project-item ${selectedProjectId === p.id ? "selected" : ""}`}
                                onClick={() => setSelectedProjectId(p.id)}
                            >
                                <div className="color-bar" style={{ background: p.color }} />
                                <div className="project-info">
                                    <div className="project-title">{p.name}</div>
                                    {p.description && <div className="project-desc">{p.description}</div>}
                                    <div className="project-meta">Creador: {p.owner}</div>
                                </div>
                                {p.owner === normalizedUserEmail && (
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <button
                                            className="btn small"
                                            onClick={(e) => {
                                                e.stopPropagation();

                                                setEditingProjectId(p.id);
                                                setName(p.name || "");
                                                setDescription(p.description || "");
                                                setColor(p.color || "#60a5fa");
                                                setSelectedMembers(p.members || []);
                                                setOpen(true);
                                            }}
                                            title="Editar proyecto"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteProject(p.id);
                                            }}
                                            title="Eliminar proyecto"
                                        >
                                            ✖
                                        </button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </aside>
            );
        };

        // --------------------------
        // TaskCard (internal)
        // --------------------------
        const TaskCard: React.FC<{
            task: Task;
            onEdit: () => void;
            onDelete: () => void;
            canEdit: boolean;
        }> = ({ task, onEdit, onDelete, canEdit }) => {
            return (
                <div className="task-card">
                    <div className="task-top">
                        <div className="task-title">{task.title}</div>
                        {canEdit && (
                            <button type="button" className="task-delete" onClick={(e) => { e.stopPropagation(); console.debug('App.TaskCard: delete clicked', task.id); onDelete(); }} title="Eliminar tarea">✕</button>
                        )}
                    </div>
                    <div className="task-desc">{task.description || "Sin descripción"}</div>
                    <div className="task-bottom">
                        <span className={`priority ${task.priority}`}>{task.priority}</span>
                        {canEdit && <button type="button" className="task-edit" onClick={(e) => { e.stopPropagation(); console.debug('App.TaskCard: edit clicked', task.id); onEdit(); }}>Editar</button>}
                    </div>
                </div>
            );
        };

        // --------------------------
        // TaskEditorModal (internal)
        // --------------------------
        const TaskEditorModal: React.FC<{
            task: Task;
            onClose: () => void;
            onSave: (t: Task) => void;
            members?: string[];
        }> = ({ task, onClose, onSave, members = [] }) => {
            const [title, setTitle] = useState(task.title || "");
            const [description, setDescription] = useState(task.description || "");
            const [dueDate, setDueDate] = useState<string | "">(task.dueDate ?? "");
            const [priority, setPriority] = useState<Task["priority"]>(task.priority || "media");
            const [assignee, setAssignee] = useState<string>(task.assignee ?? "");

            const handleSave = () => {
                const cleaned: Task = {
                    ...task,
                    title: title.trim() || "Sin título",
                    description: description ?? "",
                    dueDate: dueDate || null,
                    priority,
                    assignee: assignee ? normalize(assignee) : null,
                };
                onSave(cleaned);
            };

            return (
                <div className="modal-backdrop">
                    <div className="modal">
                        <h3>Editar tarea</h3>
                        <label>Título</label>
                        <input value={title} onChange={(e) => setTitle(e.target.value)} />
                        <label>Descripción</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
                        <label>Fecha límite</label>
                        <input type="date" value={dueDate || ""} onChange={(e) => setDueDate(e.target.value)} />
                        <label>Prioridad</label>
                        <select value={priority} onChange={(e) => setPriority(e.target.value as any)}>
                            <option value="alta">Alta</option>
                            <option value="media">Media</option>
                            <option value="baja">Baja</option>
                        </select>
                        <label>Asignar a</label>
                        <select value={assignee ?? ""} onChange={(e) => setAssignee(e.target.value)}>
                            <option value="">Sin asignar</option>
                            {members.map((m) => (
                                <option key={m} value={m}>
                                    {m}
                                </option>
                            ))}
                        </select>

                        <div className="modal-actions">
                            <button className="btn" onClick={onClose}>Cancelar</button>
                            <button className="btn primary" onClick={handleSave}>Guardar</button>
                        </div>
                    </div>
                </div>
            );
        };

        // --------------------------
        // App Render
        // --------------------------
        return (
            <div className="app-container">
                <Topbar />
                <div className="main-grid">
                    {/* Panel de proyectos */}
                    <ProjectsPanel />
                    {/* Kanban board */}
                    <div className="board-area">
                        {selectedProject ? (
                            <Board
                                project={selectedProject}
                                onSave={saveProject}
                                canEdit={canEditSelectedProject}
                                currentUserEmail={userEmail}
                            />
                        ) : (
                            <div className="board-placeholder">Selecciona un proyecto para ver su tablero</div>
                        )}
                    </div>
                </div>
            </div>
        );
    }
