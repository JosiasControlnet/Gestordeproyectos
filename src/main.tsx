import 'bootstrap/dist/css/bootstrap.min.css';
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ProtectedApp from "./ProtectedApp";
import "./index.css";
import { initData } from "./utils/initData";


initData();
ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <BrowserRouter>
            <ProtectedApp />
        </BrowserRouter>
    </React.StrictMode>
);
