// src/utils/initData.ts

type RawUser = {
    id: string;
    name?: string;
    email: string;
    password: string;
};

const normalize = (s?: string) => (s || "").trim().toLowerCase();

export function initData() {
    const USERS_KEY = "gestor:users";
    const DATA_PREFIX = "gestor:data:";

    console.log("♻️ Sobrescribiendo datos iniciales...");

    // 1️⃣ Crear y guardar SIEMPRE los usuarios base
    const defaults: RawUser[] = [
        { id: crypto.randomUUID(), name: "Pepe", email: "pepe@gmail.com", password: "1" },
        { id: crypto.randomUUID(), name: "Josias", email: "josias@gmail.com", password: "1" },
    ];

    localStorage.setItem(USERS_KEY, JSON.stringify(defaults));

    // 2️⃣ Crear proyecto inicial para cada usuario
    for (const user of defaults) {
        const email = normalize(user.email);
        const key = `${DATA_PREFIX}${email}`;

        const project = {
            id: crypto.randomUUID(),
            name: `Primer proyecto ${user.name ?? email.split("@")[0]}`,
            description: "",
            color: "#60a5fa",
            endDate: null,
            owner: email,
            members: [] as string[],
            states: [
                { id: crypto.randomUUID(), title: "Por hacer" },
                { id: crypto.randomUUID(), title: "En progreso" },
                { id: crypto.randomUUID(), title: "Testeo" },
                { id: crypto.randomUUID(), title: "Terminado" },
            ],
            columnsBg: {},
            tasks: [],
        };

        const data = {
            projects: [project],
            theme: "light",
        };

        localStorage.setItem(key, JSON.stringify(data));
    }

    console.log("✅ Datos iniciales restablecidos");
}
