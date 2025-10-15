import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import App from "./App";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { isAuthenticated, logoutUser } from "./utils/auth";
import { useEffect, useState } from "react";

export default function ProtectedApp() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());

    useEffect(() => {
        if (!isLoggedIn) {
            navigate("/login");
        }
    }, [isLoggedIn, navigate]);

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
                    isLoggedIn ? (
                        <div>
                            <div className="flex justify-end p-4">
                                <button
                                    onClick={handleLogout}
                                    className="bg-red-500 text-white px-3 py-1 rounded"
                                >
                                    Cerrar sesión
                                </button>
                            </div>
                            <App />
                        </div>
                    ) : (
                        <Navigate to="/login" replace />
                    )
                }
            />

            <Route
                path="/login"
                element={<Login onLoginSuccess={() => setIsLoggedIn(true)} />}
            />

            <Route path="/register" element={<Register />} />

            {/* Cualquier otra ruta → redirige */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
