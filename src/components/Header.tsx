import React from 'react'


export default function Header({ theme, onToggle }: { theme: 'light' | 'dark'; onToggle: () => void }) {
    return (
        <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestor de Proyectos</h1>
    <div className="flex items-center gap-4">
    <button className="px-3 py-1 border rounded" onClick={onToggle}>
    {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
    </button>
    </div>
    </header>
)
}