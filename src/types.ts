export type ID = string


export type Priority = 'alta' | 'media' | 'baja'


export type TaskState = {
    id: ID
    title: string
}


export type Task = {
    id: ID
    title: string
    description?: string
    dueDate?: string | null // ISO
    priority: Priority
    tags: string[]
    assignee?: string | null
    stateId: ID
    timeSpentMinutes?: number
    createdAt: string
    order?: number
    comments?: Comment[]
}


export type Project = {
    id: ID;
    name: string;
    description?: string;
    color: string;
    endDate?: string | null;
    owner: string; // 🆕 email del creador
    members: string[]; // otros usuarios invitados
    states: TaskState[];
    columnsBg?: Record<ID, string>;
    tasks: Task[];
}

export type AppData = {
    projects: Project[]
    theme: 'light' | 'dark'
}

export type User = {
    name?: string;
    email?: string | null;
}

// Añadimos el tipo Comment al final para evitar dependencias circulares
export type Comment = {
    id: ID
    author: string
    text: string
    createdAt: string
}
