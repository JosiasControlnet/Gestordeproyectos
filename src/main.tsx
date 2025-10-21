import 'bootstrap/dist/css/bootstrap.min.css';
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ProtectedApp from "./ProtectedApp";
import "./index.css";
import { initData } from "./utils/initData";


try {
    const savedTheme = localStorage.getItem('gestor:theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
} catch (e) {
    // ignore (e.g., during SSR or restricted environments)
}


initData();
ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <BrowserRouter>
            <ProtectedApp />
        </BrowserRouter>
    </React.StrictMode>
);
