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
