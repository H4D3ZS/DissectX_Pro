import axios from "axios";

// In production (served by Rust), use relative path. In dev (Tauri/Vite), use localhost:1337.
const isProd = import.meta.env.PROD;
export const API_URL = isProd ? "/api" : "http://localhost:1337/api";
export let API_TOKEN = ""; // Managed dynamically

export const setAuthToken = (token: string) => {
    API_TOKEN = token;
    api.defaults.headers.common["X-API-KEY"] = token;
};

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const fetchStats = async () => {
    try {
        const res = await api.get("/overlord/stats");
        return res.data; // { active_sessions, captured_creds, ... }
    } catch (err) {
        console.error("Failed to fetch stats", err);
        return { active_sessions: 0, captured_creds: 0, uptime: 0 };
    }
};
