import React, { useMemo, useEffect, useState } from "react";
import { AppData, Project, User } from "./types";
import ProjectsPanel from "./components/ProjectsPanel";
import Board from "./components/Board";
import Header from "./components/Header";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { getAllUsers } from "./utils";

const DEFAULT: AppData = {
    projects: [],
    theme: "light",
};

const normalize = (s?: string) => (s || "").trim().toLowerCase();

interface AppProps {
    userEmail: string;
}

export default function App({ userEmail }: AppProps) {
    const normalizedUserEmail = normalize(userEmail);
    const storageKey = `gestor:data:${normalizedUserEmail}`;
    const [data, setData] = useLocalStorage<AppData>(storageKey, DEFAULT);
    const [selectedProjectId, setSelectedProjectId] = useLocalStorage<string | null>(
        `gestor:selected:${normalizedUserEmail}`,
        null
    );

    // 🔄 Forzar refresco global de proyectos cuando se modifica algo
    const [lastUpdate, setLastUpdate] = useState(Date.now());

    // === Funciones de lectura/escritura ===
    const readAppDataFor = (email: string): AppData => {
        const key = `gestor:data:${normalize(email)}`;
        const raw = localStorage.getItem(key);
        if (!raw) return { projects: [], theme: "light" };
        try {
            return JSON.parse(raw) as AppData;
        } catch {
            return { projects: [], theme: "light" };
        }
    };

    const writeAppDataFor = (email: string, appData: AppData) => {
        const key = `gestor:data:${normalize(email)}`;
        localStorage.setItem(key, JSON.stringify(appData));
    };

    // === Proyectos visibles ===
    const visibleProjects = useMemo(() => {
        const allUsers: User[] = (getAllUsers() || []).filter(
            (u): u is User => typeof u?.email === "string"
        );

        const allProjects: Project[] = [];
        for (const u of allUsers) {
            const ownerEmail = normalize(u.email);
            const stored = readAppDataFor(ownerEmail);
            allProjects.push(...(stored.projects || []));
        }

        return allProjects.filter((p) => {
            const owner = normalize(p.owner);
            const members = (p.members || []).map((m) => normalize(m));
            return owner === normalizedUserEmail || members.includes(normalizedUserEmail);
        });
    }, [normalizedUserEmail, data.theme, lastUpdate]);

    // === Proyecto seleccionado ===
    const selectedProject = useMemo(
        () => visibleProjects.find((p) => p.id === selectedProjectId) ?? null,
        [visibleProjects, selectedProjectId]
    );

    // === CRUD ===
    function saveProject(project: Project) {
        const owner = normalize(project.owner || normalizedUserEmail);
        const ownerData = readAppDataFor(owner);
        ownerData.projects = [
            ...(ownerData.projects || []).filter((p) => p.id !== project.id),
            { ...project, owner, members: (project.members || []).map((m) => normalize(m)) },
        ];
        writeAppDataFor(owner, ownerData);
        setLastUpdate(Date.now()); // 🔄 fuerza refresco
    }

    function createProject(project: Project) {
        const owner = normalize(project.owner || normalizedUserEmail);
        const ownerData = readAppDataFor(owner);
        const normalizedProject = {
            ...project,
            owner,
            members: (project.members || []).map((m) => normalize(m)),
        };
        ownerData.projects = [...(ownerData.projects || []), normalizedProject];
        writeAppDataFor(owner, ownerData);
        setLastUpdate(Date.now());
    }

    function deleteProject(projectId: string) {
        const allUsers = (getAllUsers() || []).filter(
            (u): u is User => typeof u?.email === "string"
        );
        for (const u of allUsers) {
            const ownerEmail = normalize(u.email);
            const ownerData = readAppDataFor(ownerEmail);
            if (ownerData.projects.some((p) => p.id === projectId)) {
                ownerData.projects = ownerData.projects.filter((p) => p.id !== projectId);
                writeAppDataFor(ownerEmail, ownerData);
            }
        }
        setLastUpdate(Date.now());
        if (selectedProjectId === projectId) setSelectedProjectId(null);
    }

    // === Tema ===
    function setTheme(theme: "light" | "dark") {
        setData((prev) => ({ ...prev, theme }));
        document.documentElement.setAttribute("data-theme", theme);
    }

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", data.theme);
    }, [data.theme]);

    // === Sincronización con localStorage (otras pestañas) ===
    useEffect(() => {
        const handler = () => setLastUpdate(Date.now());
        window.addEventListener("storage", handler);
        return () => window.removeEventListener("storage", handler);
    }, []);

    const canEditSelectedProject =
        !!selectedProject && normalize(selectedProject.owner) === normalizedUserEmail;

    return (
        <div className="min-h-screen p-4">
            <Header
                theme={data.theme}
                onToggle={() => setTheme(data.theme === "dark" ? "light" : "dark")}
            />
            <div className="grid grid-cols-12 gap-4 mt-4">
                <div className="col-span-3">
                    <ProjectsPanel
                        projects={visibleProjects}
                        onCreate={createProject}
                        onDelete={deleteProject}
                        onSelect={(id) => setSelectedProjectId(id)}
                        selectedId={selectedProjectId}
                        onSaveProject={saveProject}
                        currentUserEmail={normalizedUserEmail}
                    />
                </div>
                <div className="col-span-9">
                    {selectedProject ? (
                        <Board
                            project={selectedProject}
                            onSave={saveProject}
                            canEdit={!!canEditSelectedProject}
                            currentUserEmail={normalizedUserEmail}
                        />
                    ) : (
                        <div className="p-6 border rounded">
                            Selecciona un proyecto para ver su tablero
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
