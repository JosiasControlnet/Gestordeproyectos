// src/utils/auth.ts

interface User {
    email: string;
    password: string;
}

const USERS_KEY = "gestor:users";
const CURRENT_USER_KEY = "gestor:currentUser";

/** 📦 Obtener lista de usuarios guardados */
function getUsers(): User[] {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
}

/** 💾 Guardar lista de usuarios */
function saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** 🧍‍♂️ Registrar un nuevo usuario */
export function registerUser(email: string, password: string): boolean {
    const users = getUsers();
    const exists = users.some((u) => u.email === email);

    if (exists) return false;

    users.push({ email, password });
    saveUsers(users);
    return true;
}

/** 🔑 Iniciar sesión */
export function loginUser(email: string, password: string): boolean {
    const users = getUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    return !!found;
}

/** ✅ Verificar si hay usuario autenticado */
export function isAuthenticated(): boolean {
    return !!localStorage.getItem(CURRENT_USER_KEY);
}

/** 📧 Guardar el usuario actualmente logueado */
export function setCurrentUser(email: string): void {
    localStorage.setItem(CURRENT_USER_KEY, email);
}

/** 📧 Obtener el correo del usuario actual */
export function getCurrentUser(): string | null {
    return localStorage.getItem(CURRENT_USER_KEY);
}

/** 🚪 Cerrar sesión */
export function logoutUser(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
}
