
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import App from "./App";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { isAuthenticated, getCurrentUser } from "./utils/auth";
import { useState } from "react";

export default function ProtectedApp() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
    const [userEmail, setUserEmail] = useState<string | null>(getCurrentUser());

    return (
        <Routes>
            <Route
                path="/"
                element={
                    isLoggedIn && userEmail ? (
                        <App userEmail={userEmail} />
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
                            navigate("/");
                        }}
                    />
                }
            />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
