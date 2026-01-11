import { useState } from "react";
// import { Shield } from "lucide-react"; 
import { api } from "../api";

interface LoginProps {
    onLogin: (token: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        let authToken = "";

        // Dev Mode: Allow admin:admin to map to "secret"
        if (username === "admin" && password === "admin") {
            authToken = "secret";
        } else {
            // Fallback: treat password as token if username is empty or just retry whatever password is
            authToken = password;
        }

        try {
            // Verify token by making a cheap API call
            await api.get("/phishlets", { headers: { "X-API-KEY": authToken } });
            onLogin(authToken);
        } catch (err) {
            console.error(err);
            setError("Invalid Credentials or Connection Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative h-screen flex items-center justify-center bg-zinc-950 overflow-hidden font-sans">
            <div className="absolute inset-0 bg-[url('/src/assets/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-20"></div>

            <div className="relative z-10 w-full max-w-md p-10 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_0_50px_-12px_rgba(239,68,68,0.25)] ring-1 ring-white/5">
                <div className="flex flex-col items-center mb-8">
                    <div className="relative w-24 h-24 mb-6 group">
                        <div className="absolute inset-0 bg-red-600 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                        <img src="/src/assets/logo.png" alt="Logo" className="relative w-full h-full object-contain drop-shadow-2xl" />
                    </div>
                    <h2 className="text-3xl font-bold text-center text-white tracking-tight">Dissect<span className="text-red-500">Phisher</span></h2>
                    <p className="text-zinc-500 text-sm mt-2 tracking-wide font-mono">AUTHORIZED PERSONNEL ONLY</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest pl-1">Identity</label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all duration-300"
                                placeholder="OPSEC_ID"
                            />
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest pl-1">Clearance</label>
                        <div className="relative group">
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all duration-300"
                                placeholder="••••••••••••"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center font-medium animate-pulse">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full relative group overflow-hidden bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold py-3.5 rounded-xl transition-all duration-300 shadow-[0_0_20px_-5px_rgba(220,38,38,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Establishing Link...</span>
                                </>
                            ) : (
                                "ACCESS MAINFRAME"
                            )}
                        </span>
                    </button>

                    <div className="text-center">
                        <span className="text-[10px] text-zinc-600 font-mono">SECURE CONNECTION :: ENCRYPTED</span>
                    </div>
                </form>
            </div>
            <div className="absolute bottom-4 text-zinc-700 text-xs font-mono">v1.3.0-PREMIUM [SECURE]</div>
        </div>
    );
}
