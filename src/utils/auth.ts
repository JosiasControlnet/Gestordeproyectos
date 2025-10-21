// src/utils/auth.ts

interface User {
    email: string;
    password: string;
}

const USERS_KEY = "gestor:users";
const CURRENT_USER_KEY = "gestor:currentUser";


export function getUsers(): User[] {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
}


export function saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}


export function registerUser(email: string, password: string): boolean {
    const users = getUsers();
    const exists = users.some((u) => u.email === email);

    if (exists) return false;

    users.push({ email, password });
    saveUsers(users);
    return true;
}


export function loginUser(email: string, password: string): boolean {
    const users = getUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    return !!found;
}


export function isAuthenticated(): boolean {
    return !!localStorage.getItem(CURRENT_USER_KEY);
}


export function setCurrentUser(email: string): void {
    localStorage.setItem(CURRENT_USER_KEY, email);
}


export function getCurrentUser(): string | null {
    return localStorage.getItem(CURRENT_USER_KEY);
}


export function logoutUser(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
}
