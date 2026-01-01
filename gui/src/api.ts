import axios from "axios";

// In production (served by Rust), use relative path. In dev (Tauri/Vite), use localhost:1337.
const isProd = import.meta.env.PROD;
export const API_URL = isProd ? "/api" : "http://localhost:1337/api";
export const API_TOKEN = "secret"; // TODO: Manage via Login State in App.tsx

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        "X-API-KEY": API_TOKEN,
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
