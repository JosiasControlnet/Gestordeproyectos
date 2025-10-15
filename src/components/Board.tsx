import React, { useState, useMemo } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";
import TaskEditorModal from "./TaskEditorModal";
import { Project, Task } from "../types";

interface BoardProps {
    project: Project;
    onSave: (p: Project) => void;
    canEdit: boolean;
    currentUserEmail: string;
}

const normalize = (s?: string | null) => (s || "").toString().trim().toLowerCase();

const Board: React.FC<BoardProps> = ({ project, onSave, canEdit, currentUserEmail }) => {
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [filterMyTasks, setFilterMyTasks] = useState(false);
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
        const tasks = normalizedTasks.filter((t) => t.stateId === stateId);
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

        const tasksCopy = normalizedTasks.map((t) => ({ ...t }));

        const sourceTasks = tasksCopy
            .filter((t) => t.stateId === source.droppableId)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        const destTasks = tasksCopy
            .filter((t) => t.stateId === destination.droppableId)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        const [movedTask] = sourceTasks.splice(source.index, 1);
        movedTask.stateId = destination.droppableId;
        destTasks.splice(destination.index, 0, movedTask);

        const otherTasks = tasksCopy.filter(
            (t) => t.stateId !== source.droppableId && t.stateId !== destination.droppableId
        );

        const updatedTasks = [...otherTasks, ...sourceTasks, ...destTasks].map((t, i) => ({
            ...t,
            order: i,
        }));

        onSave({ ...project, tasks: updatedTasks });
    };

    return (
        <div className="container-fluid bg-light py-4 min-vh-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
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

                {canEdit && (
                    <button className="btn btn-primary shadow-sm" onClick={addTask}>
                        ➕ Añadir tarea
                    </button>
                )}
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="row g-4">
                    {project.states.map((state) => (
                        <div key={state.id} className="col-12 col-md-6 col-lg-3">
                            <div className="card border-0 shadow-sm rounded-3 h-100">
                                <div className="card-header bg-white border-0 d-flex justify-content-between">
                                    <h5 className="mb-0 fw-semibold">{state.title}</h5>
                                    <span className="badge bg-secondary">
                    {filteredTasks(state.id).length}
                  </span>
                                </div>

                                <div className="card-body bg-light-subtle p-2" style={{ minHeight: "200px" }}>
                                    <Droppable droppableId={state.id}>
                                        {(provided) => (
                                            <div ref={provided.innerRef} {...provided.droppableProps}>
                                                {filteredTasks(state.id)
                                                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                                                    .map((t, idx) => (
                                                        <Draggable
                                                            key={t.id}
                                                            draggableId={t.id}
                                                            index={idx}
                                                            isDragDisabled={!canEdit}
                                                        >
                                                            {(p) => (
                                                                <div
                                                                    ref={p.innerRef}
                                                                    {...p.draggableProps}
                                                                    {...p.dragHandleProps}
                                                                >
                                                                    <TaskCard
                                                                        task={t}
                                                                        onEdit={() => setEditingTask(t)}
                                                                        onDelete={() => deleteTask(t.id)}
                                                                        canEdit={canEdit}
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
                        </div>
                    ))}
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
        </div>
    );
};

export default Board;
