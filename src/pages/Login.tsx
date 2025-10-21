import { useState, useEffect } from "react";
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


    const [localTheme, setLocalTheme] = useState<'light' | 'dark'>(() => {
        try {
            const saved = localStorage.getItem('gestor:theme');
            return saved === 'dark' ? 'dark' : 'light';
        } catch (e) {
            return 'light';
        }
    });
    const [rotating, setRotating] = useState(false);

    useEffect(() => {

        try {
            document.documentElement.setAttribute('data-theme', localTheme);
            localStorage.setItem('gestor:theme', localTheme);
        } catch (e) {}
    }, [localTheme]);

    const handleThemeClick = () => {
        setRotating(true);
        setLocalTheme((t) => (t === 'light' ? 'dark' : 'light'));
        window.setTimeout(() => setRotating(false), 380);
    };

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
        <div className="auth-page vh-100 d-flex flex-column">

            <nav className="py-3 px-4 d-flex justify-content-between align-items-center" style={{ backgroundColor: "#0d6efd" }}>
                <h4 className="m-0 text-white">Gestor de proyectos</h4>
                <div>
                    <button
                        type="button"
                        onClick={handleThemeClick}
                        className={`auth-theme-toggle${rotating ? ' rotating' : ''}`}
                        title="Cambiar tema"
                        aria-label="Cambiar tema"
                        aria-pressed={localTheme === 'dark'}
                    >
                        {localTheme === 'light' ? (

                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                                <path d="M21 12.79A9 9 0 0111.21 3 7 7 0 0012 21a9 9 0 009-8.21z" fill="currentColor" />
                            </svg>
                        ) : (

                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                                <path d="M6.76 4.84l-1.8-1.79L3.17 4.83l1.79 1.8 1.8-1.79zM1 13h3v-2H1v2zm10-9h2V1h-2v3zm7.03 1.02l1.79-1.8-1.79-1.79-1.8 1.79 1.8 1.8zM17.24 19.16l1.8 1.79 1.79-1.79-1.79-1.8-1.8 1.8zM21 11v2h3v-2h-3zM12 7a5 5 0 100 10 5 5 0 000-10zm-7.24 4.16l-1.8 1.79L3.17 17.17l1.79-1.8-1.8-1.79z" fill="currentColor" />
                            </svg>
                        )}
                    </button>
                </div>
            </nav>


            <div className="flex-grow-1 d-flex justify-content-center align-items-center">
                <div className="card shadow-sm p-4 auth-card" style={{ maxWidth: "400px", width: "100%" }}>
                    <h2 className="text-center mb-4 fw-bold text-dark">Iniciar sesión</h2>

                    {error && <div className="alert alert-danger text-center">{error}</div>}

                    <form onSubmit={handleLogin}>
                        <div className="mb-3">
                            <label className="form-label">Correo electrónico</label>
                            <input
                                type="email"
                                className="form-control form-control-lg"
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
                                className="form-control form-control-lg"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary w-100 btn-lg shadow-sm">
                            Entrar
                        </button>
                    </form>

                    <p className="text-center mt-3 text-muted">
                        ¿No tienes cuenta?{" "}
                        <Link to="/register" className="text-decoration-none fw-semibold">
                            Regístrate
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
