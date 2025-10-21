import { useState, FormEvent, useEffect } from "react";
import { registerUser } from "../utils";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const navigate = useNavigate();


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

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (password.length < 8) {
            alert("La contraseña debe tener al menos 8 caracteres.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Las contraseñas no coinciden.");
            return;
        }

        try {
            registerUser({
                name: email.split("@")[0],
                email,
                password,
            });
            alert("Registro exitoso. Ahora puedes iniciar sesión.");
            navigate("/login");
        } catch (err) {
            if (err instanceof Error) alert(err.message);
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
                <div
                    className="card shadow-lg border-0 rounded-4 p-4 auth-card"
                    style={{ maxWidth: "400px", width: "100%" }}
                >
                    <h2 className="text-center mb-4 fw-bold text-dark">
                        Crear cuenta
                    </h2>

                    <form onSubmit={handleSubmit}>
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
                                minLength={8}
                            />

                        </div>

                        <div className="mb-3">
                            <label className="form-label">Confirmar contraseña</label>
                            <input
                                type="password"
                                className="form-control form-control-lg"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 btn-lg shadow-sm"
                        >
                            Registrarse
                        </button>
                    </form>

                    <p className="text-center mt-3 text-muted">
                        ¿Ya tienes cuenta?{" "}
                        <Link
                            to="/login"
                            className="text-decoration-none fw-semibold"
                        >
                            Inicia sesión
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
