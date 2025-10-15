import { getActiveUser, logoutUser } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const Dashboard = () => {
    const user = getActiveUser();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser();
        navigate("/login");
    };

    return (
        <div className="container py-5 text-center">
            <div className="card shadow-lg border-0 rounded-4 mx-auto" style={{ maxWidth: "500px" }}>
                <div className="card-body">
                    <h1 className="card-title mb-4 fw-bold text-primary">
                        Bienvenido, {user?.name || "Usuario"}
                    </h1>

                    <p className="text-muted mb-4">
                        Estás en tu panel de control. Desde aquí puedes gestionar tus proyectos y tareas.
                    </p>

                    <button
                        onClick={handleLogout}
                        className="btn fw-semibold text-white px-4 py-2 shadow"
                        style={{
                            background: "linear-gradient(90deg, #2563eb, #7c3aed)", // azul a violeta
                            border: "none",
                        }}
                    >
                        🚪 Cerrar sesión
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
