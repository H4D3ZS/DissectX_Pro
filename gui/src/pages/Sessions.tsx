import { useEffect, useState } from "react";
import { Terminal, Copy, Trash2, ExternalLink } from "lucide-react";
import { api } from "../api";

interface Session {
    id: string;
    username: string | null;
    password: string | null;
    tokens_captured: boolean;
}

export default function Sessions() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const res = await api.get("/sessions");
            setSessions(res.data);
        } catch (err) {
            console.error("Failed to fetch sessions", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold">Live Sessions</h2>
                    <p className="text-zinc-400">Real-time interactions and captured credentials.</p>
                </div>
                <button onClick={fetchSessions} className="bg-sidebar border border-white/10 px-4 py-2 rounded-lg text-sm hover:bg-white/5">
                    Refresh
                </button>
            </header>

            {loading ? (
                <div className="text-zinc-500">Loading stream...</div>
            ) : (
                <div className="grid gap-4">
                    {sessions.length === 0 && (
                        <div className="text-zinc-500 bg-sidebar p-8 rounded-xl border border-dashed border-white/10 text-center">
                            No active sessions detected via Aegis Stream.
                        </div>
                    )}

                    {sessions.map((session) => (
                        <div key={session.id} className="bg-sidebar border border-white/5 rounded-xl p-4 flex items-center justify-between group">
                            <div className="flex items-center space-x-4">
                                <div className={`p-3 rounded-full ${session.tokens_captured ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                    <Terminal size={20} />
                                </div>
                                <div>
                                    <div className="font-mono text-sm text-zinc-300">{session.id}</div>
                                    <div className="text-xs text-zinc-500">
                                        {session.username ? session.username : "Anonymous"}
                                        {session.tokens_captured && <span className="ml-2 text-green-500 font-bold">TOKENS CAPTURED</span>}
                                    </div>
                                </div>
                            </div>

                            <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 hover:bg-white/5 rounded text-zinc-400 hover:text-white" title="View Details">
                                    <ExternalLink size={16} />
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded text-zinc-400 hover:text-white" title="Copy ID">
                                    <Copy size={16} />
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded text-zinc-400 hover:text-red-500" title="Terminate">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
