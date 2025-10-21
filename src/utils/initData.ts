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

    // Si ya hay usuarios, no sobrescribimos los datos de ejemplo.
    try {
        const existingUsers = localStorage.getItem(USERS_KEY);
        if (existingUsers) return;
    } catch (e) {
        // ignore
    }



    const defaults: RawUser[] = [
        { id: crypto.randomUUID(), name: "Pepe", email: "pepe@gmail.com", password: "1" },
        { id: crypto.randomUUID(), name: "Josias", email: "josias@gmail.com", password: "1" },
    ];

    try {
        localStorage.setItem(USERS_KEY, JSON.stringify(defaults));

        for (const user of defaults) {
            const email = normalize(user.email);
            const key = `${DATA_PREFIX}${email}`;

            // sólo inicializar si no existe ya información para ese usuario
            if (!localStorage.getItem(key)) {
                const states = [
                    { id: crypto.randomUUID(), title: "Por hacer" },
                    { id: crypto.randomUUID(), title: "En progreso" },
                    { id: crypto.randomUUID(), title: "Testeo" },
                    { id: crypto.randomUUID(), title: "Terminado" },
                ];

                const columnsBg = Object.fromEntries(states.map(s => [s.id, "#000"]));

                const project = {
                    id: crypto.randomUUID(),
                    name: `Primer proyecto ${user.name ?? email.split("@")[0]}`,
                    description: "",
                    color: "#60a5fa",
                    endDate: null,
                    owner: email,
                    members: [] as string[],
                    states,
                    columnsBg,
                    tasks: [],
                };

                const data = {
                    projects: [project],
                    theme: "light",
                };

                localStorage.setItem(key, JSON.stringify(data));
            }
        }
    } catch (e) {
        // ignore storage errors
    }


}
