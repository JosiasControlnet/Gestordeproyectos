import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import App from "./App";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { isAuthenticated, logoutUser, getCurrentUser } from "./utils/auth";
import { useEffect, useState } from "react";

export default function ProtectedApp() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
    const [userEmail, setUserEmail] = useState<string | null>(getCurrentUser());

    useEffect(() => {
        if (!isLoggedIn && location.pathname === "/") {
            navigate("/login", { replace: true });
        }
    }, [isLoggedIn, location.pathname, navigate]);

    const handleLogout = () => {
        logoutUser();
        setIsLoggedIn(false);
        navigate("/login");
    };

    return (
        <Routes>
            <Route
                path="/"
                element={
                    isLoggedIn && userEmail ? (
                        <div>
                            <div className="flex justify-end p-4">
                                <div className="d-flex justify-content-end p-3 bg-light border-bottom shadow-sm">
                                    <button
                                        onClick={handleLogout}
                                        className="btn fw-semibold text-white px-4 shadow-sm"
                                        style={{
                                            background: "linear-gradient(90deg, #dc2626, #ef4444)", // rojo degradado
                                            border: "none",
                                        }}
                                    >
                                        🚪 Cerrar sesión
                                    </button>
                                </div>
                            </div>
                            {/* ✅ Pasa el correo del usuario a App */}
                            <App userEmail={userEmail} />
                        </div>
                    ) : (
                        <Navigate to="/login" replace />
                    )
                }
            />
            <Route
                path="/login"
                element={
                    <Login
                        onLoginSuccess={(email) => {
                            setUserEmail(email);
                            setIsLoggedIn(true);
                        }}
                    />
                }
            />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
