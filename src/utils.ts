// src/utils.ts
import { v4 as uuidv4 } from "uuid";



export const uid = (): string => uuidv4();

export const formatDateInput = (iso?: string | null): string => {
    if (!iso) return "";
    return new Date(iso).toISOString().slice(0, 10);
};

export interface User {
    id: string;
    name?: string;
    email: string; // always stored normalized (trim().toLowerCase())
    password: string;
}



const USERS_KEY = "gestor:users";
const CURRENT_USER_KEY = "gestor:currentUser";



function readUsers(): User[] {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as User[]) : [];
}

function writeUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}



/**
 * Devuelve todos los usuarios (útil para debugging).
 */
export function getAllUsers(): User[] {
    return readUsers();
}

/**
 * registerUser:
 * - Sobrecarga: puede llamarse como registerUser(email, password)
 *   o registerUser({ name, email, password }).
 * - Normaliza el email (trim + toLowerCase).
 * - Devuelve true si se registró correctamente, false si ya existía o datos inválidos.
 */
export function registerUser(email: string, password: string): boolean;
export function registerUser(user: { name?: string; email: string; password: string }): boolean;
export function registerUser(
    arg1: string | { name?: string; email: string; password: string },
    arg2?: string
): boolean {
    let name: string | undefined = undefined;
    let email: string;
    let password: string;

    if (typeof arg1 === "string") {
        email = arg1;
        password = arg2 ?? "";
    } else {
        name = arg1.name;
        email = arg1.email;
        password = arg1.password;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) return false;

    const users = readUsers();
    const exists = users.some((u) => u.email === normalizedEmail);
    if (exists) return false;

    const newUser: User = {
        id: uid(),
        name,
        email: normalizedEmail,
        password,
    };

    users.push(newUser);
    writeUsers(users);

    // Ensure initial app data exists for the new user so projects/tasks persist on reload
    try {
        const dataKey = `gestor:data:${normalizedEmail}`;
        const existing = localStorage.getItem(dataKey);
        if (!existing) {
            const initial = { projects: [], theme: "light" };
            localStorage.setItem(dataKey, JSON.stringify(initial));
        }
    } catch (e) {
        // ignore storage errors
    }

    return true;
}

/**
 * loginUser(email, password)
 * - Normaliza email y compara con usuarios guardados
 * - Devuelve true si las credenciales son correctas, false si no
 */
export function loginUser(email: string, password: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    const found = users.find((u) => u.email === normalizedEmail && u.password === password);
    return !!found;
}

/**
 * setCurrentUser(email)
 * - Guarda el email del usuario "logueado" en localStorage (normalizado).
 */
export function setCurrentUser(email: string): void {
    localStorage.setItem(CURRENT_USER_KEY, email.trim().toLowerCase());
}

/**
 * getCurrentUser()
 * - Devuelve el email del usuario actual o null
 */
export function getCurrentUser(): string | null {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? raw : null;
}

/**
 * isAuthenticated()
 * - true si hay un usuario actual guardado
 */
export function isAuthenticated(): boolean {
    return getCurrentUser() !== null;
}

/**
 * logoutUser()
 * - Borra la sesión actual
 */
export function logoutUser(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
}
