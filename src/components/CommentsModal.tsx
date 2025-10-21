import React, { useState, useEffect } from "react";
import { Task, Comment } from "../types";

interface Props {
    task: Task;
    onClose: () => void;
    onSave: (t: Task) => void;
    currentUserEmail?: string;
}

const CommentsModal: React.FC<Props> = ({ task, onClose, onSave, currentUserEmail }) => {
    const [comments, setComments] = useState<Comment[]>(task.comments ? [...task.comments] : []);
    const [newComment, setNewComment] = useState("");

    useEffect(() => {
        setComments(task.comments ? [...task.comments] : []);
    }, [task.comments]);

    const addComment = () => {
        const text = (newComment || "").trim();
        if (!text) return;
        const author = currentUserEmail ? currentUserEmail : "unknown";
        const c: Comment = { id: crypto.randomUUID(), author, text, createdAt: new Date().toISOString() };
        const updated = [...comments, c];
        setComments(updated);
        setNewComment("");
        onSave({ ...task, comments: updated });
    };

    const deleteComment = (id: string) => {
        const updated = comments.filter((c) => c.id !== id);
        setComments(updated);
        onSave({ ...task, comments: updated });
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
                    width: 520,
                    maxWidth: "100%",
                    borderRadius: 12,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                    padding: "1.25rem",
                    maxHeight: '90vh',
                    overflow: 'auto'
                }}
            >
                <h2 className="h5 mb-3">Comentarios</h2>

                <div style={{ marginBottom: 12 }}>
                    {(comments || []).length === 0 ? (
                        <div className="text-muted small">No hay comentarios</div>
                    ) : (
                        (comments || []).map((c) => (
                            <div key={c.id} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', marginBottom: 8, background: 'var(--card-bg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                    <strong style={{ fontSize: 12 }}>{c.author}</strong>
                                    <small className="text-muted">{new Date(c.createdAt).toLocaleString()}</small>
                                </div>
                                <div style={{ marginTop: 6 }}>{c.text}</div>
                                {currentUserEmail && c.author === currentUserEmail && (
                                    <div style={{ marginTop: 8, textAlign: 'right' }}>
                                        <button className="btn small" onClick={() => deleteComment(c.id)}>Eliminar</button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                <div style={{ marginBottom: 12 }}>
                    <textarea className="form-control" placeholder="Escribe un comentario..." value={newComment} onChange={(e) => setNewComment(e.target.value)} rows={4} />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                        <button className="btn primary" onClick={addComment}>Añadir comentario</button>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button className="btn" onClick={onClose}>Cerrar</button>
                </div>
            </div>
        </div>
    );
};

export default CommentsModal;

