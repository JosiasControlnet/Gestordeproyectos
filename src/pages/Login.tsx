import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser, setCurrentUser } from "../utils";

interface LoginProps {
    onLoginSuccess: (email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const success = loginUser(email, password);

        if (success) {
            setCurrentUser(email);
            onLoginSuccess(email);
            navigate("/");
        } else {
            setError("Correo o contraseña incorrectos.");
        }
    };

    return (
        <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
            <div className="card shadow-lg p-4" style={{ maxWidth: "400px", width: "100%" }}>
                <h2 className="text-center mb-4">Iniciar sesión</h2>

                {error && <div className="alert alert-danger text-center">{error}</div>}

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label">Correo electrónico</label>
                        <input
                            type="email"
                            className="form-control"
                            placeholder="tucorreo@empresa.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Contraseña</label>
                        <input
                            type="password"
                            className="form-control"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-100">
                        Entrar
                    </button>
                </form>

                <p className="text-center mt-3">
                    ¿No tienes cuenta?{" "}
                    <Link to="/register" className="text-decoration-none">
                        Regístrate
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
