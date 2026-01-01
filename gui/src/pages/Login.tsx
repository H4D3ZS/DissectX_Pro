import { useState } from "react";
// import { Shield } from "lucide-react"; 
import { api } from "../api";

interface LoginProps {
    onLogin: (token: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
    const [token, setToken] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await api.get("/phishlets", { headers: { "X-API-KEY": token } });
            onLogin(token);
        } catch (err) {
            console.error(err);
            setError("Invalid API Token or Connection Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-background">
            <div className="w-full max-w-sm p-8 bg-sidebar border border-white/5 rounded-2xl shadow-2xl">
                <div className="flex flex-col items-center mb-6">
                    <img src="/src/assets/logo.png" alt="Logo" className="w-16 h-16 object-contain mb-4 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                    <h2 className="text-2xl font-bold text-center">DissectPhisher</h2>
                </div>

                <p className="text-zinc-500 text-center mb-8 text-sm">Authorized Access Only</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Access Token</label>
                        <input
                            type="password"
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                            className="w-full bg-background border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-red-500 transition-colors"
                            placeholder="••••••••••••••••"
                        />
                    </div>

                    {error && <div className="text-red-500 text-sm text-center">{error}</div>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-red-600 hover:bg-red-500 text-white font-medium py-2 rounded-lg transition-colors disabled:opacity-50"
                    >
                        {loading ? "Verifying..." : "Initialize Session"}
                    </button>
                </form>
            </div>
        </div>
    );
}
