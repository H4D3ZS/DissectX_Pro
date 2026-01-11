import { useState, useEffect } from "react";
import { Table, Key, Globe, Clock, Download, RefreshCw } from "lucide-react";
import { api } from "../api";

interface Session {
    id: string;
    phishlet: string;
    landing_url: string;
    username?: string;
    password?: string;
    remote_addr: string;
    user_agent: string;
    cookie_tokens: Record<string, any>;
    created_at: number;
}

export default function Sessions() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const res = await api.get("/overlord/loot");
            // Sort by latest
            const sorted = (res.data as Session[]).sort((a, b) => b.created_at - a.created_at);
            setSessions(sorted);
        } catch (err) {
            console.error("Failed to fetch loot:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const exportLoot = () => {
        const text = sessions.map(s =>
            `[${new Date(s.created_at * 1000).toLocaleString()}] ${s.phishlet}\nURL: ${s.landing_url}\nUser: ${s.username || "N/A"}\nPass: ${s.password || "N/A"}\nTokens: ${JSON.stringify(s.cookie_tokens)}\nUA: ${s.user_agent}\nIP: ${s.remote_addr}\n----------------------------------------`
        ).join("\n\n");

        const blob = new Blob([text], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `dissectx_loot_${Date.now()}.txt`;
        a.click();
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black uppercase tracking-widest text-white">Loot & Sessions</h2>
                <div className="flex space-x-4">
                    <button
                        onClick={fetchSessions}
                        className="flex items-center space-x-2 text-zinc-400 hover:text-white transition-colors"
                    >
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                        <span className="text-xs font-bold uppercase tracking-widest">Refresh</span>
                    </button>
                    <button
                        onClick={exportLoot}
                        className="bg-green-600 hover:bg-green-500 text-white font-bold px-6 py-2 rounded text-xs uppercase tracking-widest transition-colors flex items-center space-x-2"
                    >
                        <Download size={16} />
                        <span>Export All</span>
                    </button>
                </div>
            </div>

            <div className="bg-[#1a1b26] border border-white/5 rounded-xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-black/20 border-b border-white/5 text-xs text-zinc-500 uppercase tracking-widest font-bold">
                                <th className="p-4">Timestamp</th>
                                <th className="p-4">Phishlet</th>
                                <th className="p-4">Victim IP</th>
                                <th className="p-4 text-center">Creds</th>
                                <th className="p-4 text-center">Tokens</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {sessions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-zinc-500 italic">No loot captured yet. Go phishing!</td>
                                </tr>
                            ) : (
                                sessions.map((s) => (
                                    <tr key={s.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="p-4 text-zinc-400 font-mono text-xs">
                                            {new Date(s.created_at * 1000).toLocaleString()}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center space-x-2">
                                                <Globe size={14} className="text-blue-500" />
                                                <span className="text-white font-bold">{s.phishlet}</span>
                                            </div>
                                            <div className="text-[10px] text-zinc-600 truncate max-w-[200px]">{s.landing_url}</div>
                                        </td>
                                        <td className="p-4 text-zinc-400 font-mono text-xs">
                                            {s.remote_addr}
                                            <div className="text-[10px] text-zinc-600 truncate max-w-[150px]" title={s.user_agent}>{s.user_agent}</div>
                                        </td>
                                        <td className="p-4 text-center">
                                            {s.username || s.password ? (
                                                <div className="bg-green-500/10 border border-green-500/20 rounded p-2 text-left">
                                                    <div className="text-green-400 font-bold text-xs">{s.username}</div>
                                                    <div className="text-zinc-500 font-mono text-[10px]">{s.password}</div>
                                                </div>
                                            ) : (
                                                <span className="text-zinc-700 text-xs">-</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center">
                                            {Object.keys(s.cookie_tokens).length > 0 ? (
                                                <span className="bg-red-500/10 text-red-500 px-2 py-1 rounded text-[10px] font-bold border border-red-500/20">
                                                    CAPTURED
                                                </span>
                                            ) : (
                                                <span className="text-zinc-700 text-xs">-</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button className="text-zinc-500 hover:text-white transition-colors" title="View Details">
                                                <Table size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
