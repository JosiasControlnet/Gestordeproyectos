    import React, { useEffect, useRef, useState } from "react";

interface Props {
    show: boolean;
    onClose: () => void;
    onConfirm: (minutes: number) => void;
}

const TimeSpentModal: React.FC<Props> = ({ show, onClose, onConfirm }) => {
    const [hours, setHours] = useState<number>(0);
    const [minutes, setMinutes] = useState<number>(0);
    const hoursRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (show) {
            setHours(0);
            setMinutes(0);
            setTimeout(() => hoursRef.current?.focus(), 50);
        }
    }, [show]);

    const handleConfirm = () => {
        const h = Math.max(0, Math.floor(hours || 0));
        const m = Math.max(0, Math.floor(minutes || 0));
        onConfirm(h * 60 + m);
    };

    if (!show) return null;

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2000,
                WebkitBackdropFilter: "blur(4px)",
                backdropFilter: "blur(4px)",
                padding: "1rem",
            }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="bg-white" style={{ width: 360, borderRadius: 12, padding: "1rem", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }} role="dialog" aria-modal="true">
                <h5 className="mb-3">Tiempo invertido</h5>

                <p>¿Cuánto tiempo se dedicó para terminar la tarea?</p>

                <div className="d-flex gap-2 align-items-center mb-3">
                    <div style={{ width: 120 }}>
                        <label className="form-label small">Horas</label>
                        <input ref={hoursRef} type="number" min={0} className="form-control" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
                    </div>
                    <div style={{ width: 120 }}>
                        <label className="form-label small">Minutos</label>
                        <input type="number" min={0} max={59} className="form-control" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
                    </div>
                </div>

                <div className="d-flex justify-content-end gap-2">
                    <button className="btn btn-outline-secondary" onClick={onClose}>Cancelar</button>
                    <button className="btn btn-primary" onClick={handleConfirm}>Aceptar</button>
                </div>
            </div>
        </div>
    );
};

export default TimeSpentModal;

