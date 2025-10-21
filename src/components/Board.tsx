import React, { useState, useMemo } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";
import TaskEditorModal from "./TaskEditorModal";
import TimeSpentModal from "./TimeSpentModal";
import { Project, Task } from "../types";
import CommentsModal from "./CommentsModal";

interface BoardProps {
    project: Project;
    onSave: (p: Project) => void;
    canEdit: boolean;
    currentUserEmail: string;

}

const normalize = (s?: string | null) => (s || "").toString().trim().toLowerCase();


const contrastTextColor = (hex: string) => {
    try {
        const h = hex.replace('#', '');
        const r = parseInt(h.substring(0,2), 16);
        const g = parseInt(h.substring(2,4), 16);
        const b = parseInt(h.substring(4,6), 16);

        const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
        return luminance > 0.6 ? '#000' : '#fff';
    } catch {
        return '#fff';
    }
}

const Board: React.FC<BoardProps> = ({ project, onSave, canEdit, currentUserEmail }) => {
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [commentsTask, setCommentsTask] = useState<Task | null>(null);
    const [filterMyTasks, setFilterMyTasks] = useState(false);

    const [nameFilter, setNameFilter] = useState("");
    const [stateFilter, setStateFilter] = useState("");
    const [dateFrom, setDateFrom] = useState<string | null>(null);
    const [dateTo, setDateTo] = useState<string | null>(null);
    const [showTimeModal, setShowTimeModal] = useState(false);
    const [pendingMove, setPendingMove] = useState<{
        taskId: string;
        destinationId: string;
        destinationIndex: number;
    } | null>(null);
    const normalizedEmail = normalize(currentUserEmail);

    const normalizedTasks = useMemo(() => {
        const tasksCopy: Task[] = (project.tasks || []).map((t) => ({
            ...t,
            assignee: (t as any).assignee ?? (t as any).assignedTo ?? null,
        }));

        const byState: Record<string, Task[]> = {};
        for (const t of tasksCopy) {
            byState[t.stateId] = byState[t.stateId] || [];
            byState[t.stateId].push(t);
        }

        for (const stateId of Object.keys(byState)) {
            const arr = byState[stateId];
            arr.sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));
            arr.forEach((t, idx) => (t.order = idx));
        }

        return tasksCopy;
    }, [project.tasks]);

    const filteredTasks = (stateId: string) => {

        if (stateFilter && stateFilter !== stateId) return [];

        let tasks = normalizedTasks.filter((t) => t.stateId === stateId);


        if (nameFilter && nameFilter.trim()) {
            const q = normalize(nameFilter);
            tasks = tasks.filter((t) => normalize(t.title).includes(q));
        }


        const from = dateFrom ? String(dateFrom) : null;
        const to = dateTo ? String(dateTo) : null;
        if (from) {
            tasks = tasks.filter((t) => {
                const d = t.createdAt ? String(t.createdAt).split("T")[0] : null;
                return d ? d >= from : false;
            });
        }
        if (to) {
            tasks = tasks.filter((t) => {
                const d = t.createdAt ? String(t.createdAt).split("T")[0] : null;
                return d ? d <= to : false;
            });
        }


        if (!filterMyTasks) return tasks;

        return tasks.filter((t) => {
            const taskAssignee = normalize(t.assignee);
            const me = normalizedEmail;
            const owner = normalize(project.owner);
            if (me === owner) return taskAssignee === me || !taskAssignee;
            return taskAssignee === me;
        });
    };

    const addTask = () => {
        if (!canEdit) return;
        const initialStateId = project.states[0].id;
        const tasksInState = normalizedTasks.filter((t) => t.stateId === initialStateId);
        const newOrder = tasksInState.length;

        const newTask: Task = {
            id: crypto.randomUUID(),
            title: "Nueva tarea",
            description: "",
            stateId: initialStateId,
            createdAt: new Date().toISOString(),
            priority: "media",
            tags: [],
            assignee: null,
            timeSpentMinutes: 0,
            order: newOrder,
            comments: [],
        };

        const updated = { ...project, tasks: [...normalizedTasks, newTask] };
        onSave(updated);
        setEditingTask(newTask);
    };

    const saveTask = (task: Task) => {
        const updated = {
            ...project,
            tasks: normalizedTasks.map((t) => (t.id === task.id ? { ...task } : t)),
        };
        onSave(updated);
    };

    const deleteTask = (id: string) => {
        if (!canEdit) return;
        const updated = { ...project, tasks: normalizedTasks.filter((t) => t.id !== id) };
        onSave(updated);
    };

    const onDragEnd = (result: any) => {
        const { destination, source, draggableId } = result;
        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index)
            return;

        const task = normalizedTasks.find((t) => t.id === draggableId);
        if (!task) return;


        const destState = project.states.find((s) => s.id === destination.droppableId);
        const isTerminado = destState && normalize(destState.title) === "terminado";
        if (isTerminado) {

            setPendingMove({ taskId: draggableId, destinationId: destination.droppableId, destinationIndex: destination.index });
            setShowTimeModal(true);
            return;
        }

        // Make a shallow copy of tasks for manipulation
        const tasksCopy = normalizedTasks.map((t) => ({ ...t }));

        // If moving inside the same column, handle reorder only in that column
        if (source.droppableId === destination.droppableId) {
            const stateId = source.droppableId;
            const sourceTasks = tasksCopy
                .filter((t) => t.stateId === stateId)
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

            // Remove and insert at new index
            const [movedTask] = sourceTasks.splice(source.index, 1);
            sourceTasks.splice(destination.index, 0, movedTask);

            // Rebuild tasks setting order per column
            const updatedByState: Record<string, Task[]> = {};
            for (const s of project.states) {
                if (s.id === stateId) {
                    updatedByState[s.id] = sourceTasks.map((t, i) => ({ ...t, order: i }));
                } else {
                    updatedByState[s.id] = tasksCopy
                        .filter((t) => t.stateId === s.id)
                        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                        .map((t, i) => ({ ...t, order: i }));
                }
            }

            const updatedTasks = Object.values(updatedByState).flat();
            onSave({ ...project, tasks: updatedTasks });
            return;
        }

        // Moving between different columns
        const sourceTasks = tasksCopy
            .filter((t) => t.stateId === source.droppableId)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        const destTasks = tasksCopy
            .filter((t) => t.stateId === destination.droppableId)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        const [movedTask] = sourceTasks.splice(source.index, 1);
        movedTask.stateId = destination.droppableId;
        destTasks.splice(destination.index, 0, movedTask);

        // Rebuild tasks setting order per column (keeps order local to each column)
        const updatedByState: Record<string, Task[]> = {};
        for (const s of project.states) {
            if (s.id === source.droppableId) {
                updatedByState[s.id] = sourceTasks.map((t, i) => ({ ...t, order: i }));
            } else if (s.id === destination.droppableId) {
                updatedByState[s.id] = destTasks.map((t, i) => ({ ...t, order: i }));
            } else {
                updatedByState[s.id] = tasksCopy
                    .filter((t) => t.stateId === s.id)
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((t, i) => ({ ...t, order: i }));
            }
        }

        const updatedTasks = Object.values(updatedByState).flat();

        onSave({ ...project, tasks: updatedTasks });
    };

    const handleConfirmTime = (minutes: number) => {
        if (!pendingMove) return;
        const { taskId, destinationIndex } = pendingMove;


        const tasksCopy: Task[] = normalizedTasks.map((t) => ({ ...t }));
        const sourceStateId = normalizedTasks.find((t) => t.id === taskId)?.stateId;
        if (!sourceStateId) {
            setShowTimeModal(false);
            setPendingMove(null);
            return;
        }

        const sourceTasks = tasksCopy
            .filter((t) => t.stateId === sourceStateId)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        // destTasks no se usa aquí (solo actualizamos en la misma columna cuando se registra tiempo)

        const taskIndexInSource = sourceTasks.findIndex((t) => t.id === taskId);
        if (taskIndexInSource === -1) {
            setShowTimeModal(false);
            setPendingMove(null);
            return;
        }


        const taskToUpdate = sourceTasks[taskIndexInSource];
        taskToUpdate.timeSpentMinutes = (taskToUpdate.timeSpentMinutes ?? 0) + minutes;


        if (destinationIndex < taskIndexInSource) {

            const [movedTask] = sourceTasks.splice(taskIndexInSource, 1);
            sourceTasks.splice(destinationIndex, 0, movedTask);
        } else if (destinationIndex > taskIndexInSource) {

            const [movedTask] = sourceTasks.splice(taskIndexInSource, 1);
            sourceTasks.splice(destinationIndex, 0, movedTask);
        }

        const updatedTasks = [...tasksCopy.filter((t) => t.stateId !== sourceStateId), ...sourceTasks];

        onSave({ ...project, tasks: updatedTasks });
        setShowTimeModal(false);
        setPendingMove(null);
    };


    const handleCancelTime = () => {
        setShowTimeModal(false);
        setPendingMove(null);
    };

    return (
        <div className="container-fluid board-container py-4 min-vh-100">

            <TimeSpentModal show={showTimeModal} onClose={handleCancelTime} onConfirm={handleConfirmTime} />

            {/* Barra de filtros: checkbox + busqueda por nombre + filtro por columna + rango de fechas + botón añadir */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-2 mb-4">
                <div className="d-flex flex-wrap align-items-center gap-2">
                    <div className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            checked={filterMyTasks}
                            onChange={(e) => setFilterMyTasks(e.target.checked)}
                            id="filterMyTasks"
                        />
                        <label className="form-check-label fw-semibold" htmlFor="filterMyTasks">
                            Solo mis tareas
                        </label>
                    </div>

                    <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Buscar por nombre"
                        value={nameFilter}
                        onChange={(e) => setNameFilter(e.target.value)}
                        style={{ minWidth: 180 }}
                    />

                    <select
                        className="form-select form-select-sm"
                        value={stateFilter}
                        onChange={(e) => setStateFilter(e.target.value)}
                        style={{ minWidth: 180 }}
                    >
                        <option value="">Todas las columnas</option>
                        {project.states.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.title}
                            </option>
                        ))}
                    </select>

                    <div className="d-flex align-items-center gap-1">
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            value={dateFrom ?? ""}
                            onChange={(e) => setDateFrom(e.target.value || null)}
                            title="Desde"
                        />
                        <span className="text-muted small">—</span>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            value={dateTo ?? ""}
                            onChange={(e) => setDateTo(e.target.value || null)}
                            title="Hasta"
                        />
                    </div>
                </div>

                <div className="d-flex align-items-center">
                    {canEdit && (
                        <button type="button" className="btn btn-primary shadow-sm" onClick={addTask}>
                            Añadir tarea
                        </button>
                    )}
                </div>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="row g-3">
                    {project.states?.map((state) => {
                        // Aplicamos color al fondo del cuerpo de la columna (fondo), no a la franja del header.
                        const bodyColor = (project.columnsBg && project.columnsBg[state.id]) || project.color || "#60a5fa";
                        const headerColor = project.color || "#60a5fa"; // header keeps project color so the header stripe doesn't change
                        const headerTextCol = contrastTextColor(headerColor);
                        return (
                            <div key={state.id} className="col">
                                <div className="card rounded-3 shadow-sm border-0">
                                    <div className="card-header border-0 d-flex justify-content-between align-items-center" style={{ backgroundColor: headerColor, color: headerTextCol }}>
                                        <h5 className="mb-0 fw-semibold">{state.title}</h5>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span className="badge bg-secondary">{filteredTasks(state.id).length}</span>
                                            {canEdit && (
                                                // control para elegir color de fondo de la columna (afecta al card-body)
                                                <input
                                                    type="color"
                                                    className="column-color-input"
                                                    value={bodyColor}
                                                    onChange={(e) => {
                                                        const newColor = e.target.value;
                                                        const updatedColumns = { ...(project.columnsBg || {}) };
                                                        updatedColumns[state.id] = newColor;
                                                        onSave({ ...project, columnsBg: updatedColumns });
                                                    }}
                                                    aria-label={`Cambiar color de fondo de la columna ${state.title}`}
                                                    title="Cambiar color de fondo de la columna"
                                                />
                                             )}
                                        </div>
                                    </div>
                                    <Droppable droppableId={state.id} key={state.id}>
                                        {(provided) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.droppableProps}
                                                className="card-body"
                                                style={{ minHeight: "100px", backgroundColor: bodyColor }}
                                            >
                                                {filteredTasks(state.id).map((task, index) => (
                                                    <Draggable key={task.id} draggableId={task.id} index={index}>
                                                        {(provided) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className="mb-2"
                                                            >
                                                                <TaskCard
                                                                    task={task}
                                                                    onEdit={() => setEditingTask(task)}
                                                                    onDelete={() => deleteTask(task.id)}
                                                                    canEdit={canEdit}
                                                                    onComments={() => setCommentsTask(task)}
                                                                />
                                                             </div>
                                                         )}
                                                     </Draggable>
                                                 ))}
                                                 {provided.placeholder}
                                             </div>
                                         )}
                                     </Droppable>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </DragDropContext>

            {editingTask && canEdit && (
                <TaskEditorModal
                    task={editingTask}
                    onClose={() => setEditingTask(null)}
                    onSave={(t) => {
                        saveTask(t);
                        setEditingTask(null);
                    }}
                    members={[project.owner, ...(project.members || [])].map((m) => normalize(m))}
                />
            )}

            {commentsTask && (
                <CommentsModal
                    task={commentsTask}
                    onClose={() => setCommentsTask(null)}
                    onSave={(t) => {
                        // persistir cambios (comentarios) en la tarea
                        saveTask(t);
                        setCommentsTask(t);
                    }}
                    currentUserEmail={currentUserEmail}
                />
            )}
        </div>
    );
};

export default Board;
