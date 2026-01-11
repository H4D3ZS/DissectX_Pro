import { useState, useEffect, useRef } from "react";
import { Zap } from "lucide-react";
import { fetchStats, api } from "../api";
import { PhishletService } from "../services/PhishletService";
import clsx from "clsx";

export default function Dashboard() {
    const [command, setCommand] = useState("https://www.onlinebanking.bdo.com.ph");
    const [logs, setLogs] = useState<string[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [stats, setStats] = useState({ active_sessions: 0, status: "ONLINE", active_lure: "" });

    // WebSocket Ref
    const ws = useRef<WebSocket | null>(null);

    useEffect(() => {
        // Hydrate with real stats if available
        fetchStats().then(s => setStats(prev => ({ ...prev, ...s })));

        // Connect to Log Stream
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const host = import.meta.env.DEV ? "localhost:1337" : window.location.host;
        const token = localStorage.getItem("auth_token") || (import.meta.env.DEV ? "secret" : "");
        const wsUrl = `${protocol}//${host}/api/logs/stream?token=${token}`;

        ws.current = new WebSocket(wsUrl);

        ws.current.onopen = () => {
            setLogs(prev => [...prev, "[SYSTEM] Uplink Established. Monitoring Active."]);
        };

        ws.current.onmessage = (event) => {
            setLogs(prev => [...prev.slice(-14), event.data]); // Keep last 15 lines
        };

        ws.current.onclose = () => {
            setLogs(prev => [...prev, "[SYSTEM] Uplink Lost. Reconnecting..."]);
        };

        return () => {
            ws.current?.close();
        };
    }, []);

    const handleExecute = async () => {
        if (!command) return;

        // Basic Command Handling
        if (command.startsWith("http")) {
            // Treat as Instant Phish
            try {
                // setLogs(prev => [...prev, `[COMMAND] Deploying Instant Phish: ${command}...`]);
                await PhishletService.deployInstant(command);
                // Refresh stats to get the new active lure
                const s = await fetchStats();
                setStats(prev => ({ ...prev, ...s }));
                setCommand(""); // Clear input
            } catch (err) {
                console.error(err);
                setLogs(prev => [...prev, `[ERROR] Deployment Failed: ${err}`]);
            }
        } else {
            setLogs(prev => [...prev, `[SYSTEM] Unknown command: ${command}`]);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black uppercase tracking-widest text-white">Active Mission Control</h2>
                <button
                    onClick={async () => {
                        const domain = prompt("Enter Custom Base Domain (e.g. 127.0.0.1.nip.io for local test):", "127.0.0.1.nip.io");
                        if (domain) {
                            const email = prompt("Enter Email for Auto-SSL (Let's Encrypt):\n(Leave empty to skip SSL)", "");
                            try {
                                await api.post("/config/domain", { domain, email });
                                alert(`Configuration Saved!\nDomain: ${domain}\nSSL: ${email || "Disabled"}\n\nPlease RESTART ./dev.sh to apply SSL changes.`);
                            } catch (e) {
                                alert("Failed to save config: " + e);
                            }
                        }
                    }}
                    className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-2 rounded text-xs uppercase tracking-widest transition-colors"
                >
                    Tactical Config
                </button>
            </div>

            {/* Terminal Section */}
            <div className="bg-[#0f0f14] border border-white/10 rounded-lg overflow-hidden font-mono text-sm shadow-2xl">
                {/* Terminal Header */}
                <div className="bg-[#1a1b26] p-4 flex items-center justify-between border-b border-white/5">
                    <div className="flex space-x-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/50" />
                        <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                        <div className="w-3 h-3 rounded-full bg-green-500/50" />
                    </div>
                    <div className="text-zinc-500 text-xs">WEB_PHISHING_MODULE_V2</div>
                </div>

                {/* Terminal Body */}
                <div className="p-6 space-y-6">
                    {/* Log Output Area */}
                    <div className="h-48 overflow-y-auto mb-4 space-y-1 text-xs font-mono scrollbar-thin scrollbar-thumb-zinc-700">
                        {logs.length === 0 && <div className="text-zinc-600 italic">Waiting for system events...</div>}
                        {logs.map((log, i) => (
                            <div key={i} className="text-green-500/90 whitespace-pre-wrap font-bold">
                                <span className="text-zinc-500 mr-2">[{new Date().toLocaleTimeString().split(" ")[0]}]</span>
                                {log}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center space-x-4 border-t border-white/5 pt-4">
                        <span className="text-red-500 font-bold whitespace-nowrap">administrator@dissectx:~$</span>
                        <input
                            type="text"
                            value={command}
                            onChange={(e) => setCommand(e.target.value)}
                            className="bg-transparent border-none outline-none text-white w-full font-bold"
                            spellCheck={false}
                        />
                    </div>

                    <div className="flex justify-end space-x-4">
                        <button
                            onClick={handleExecute}
                            className="bg-red-600 hover:bg-red-500 text-white px-8 py-2 font-bold uppercase tracking-wider text-xs rounded shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all"
                        >
                            Execute
                        </button>
                        <button className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-6 py-2 font-bold uppercase tracking-wider text-xs rounded transition-colors">
                            Upload Manual Phish
                        </button>
                    </div>
                </div>

                {/* Blue Bar */}
                <div className="bg-[#0c4a6e] p-2 text-center">
                    <button className="text-[10px] font-bold text-sky-200 uppercase tracking-[0.2em] hover:text-white transition-colors">
                        Generate Enterprise Report (PDF)
                    </button>
                </div>
            </div>

            {/* Active Lure Dashboard */}
            <div className="bg-[#0f0f14] border border-white/10 rounded-xl overflow-hidden">
                <div className="bg-green-900/20 border-b border-green-500/10 p-3 px-6 flex justify-between items-center">
                    <h3 className="text-green-500 font-bold uppercase tracking-widest text-xs">Active Lure Dashboard</h3>
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                </div>

                <div className="p-8 flex items-start space-x-8">
                    {/* QR Code Placeholder */}
                    <div className="bg-white p-2 rounded-lg shrink-0">
                        <div className="w-32 h-32 bg-zinc-900 flex items-center justify-center">
                            <Zap className="text-white" size={32} />
                        </div>
                    </div>

                    <div className="flex-1 space-y-6">
                        <div>
                            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Phished URL for Target Victim</label>
                            <div className="flex-1 bg-black border border-green-900/50 rounded p-3 font-mono text-green-400 text-xs truncate" title={stats.active_lure}>
                                {stats.active_lure || "WAITING FOR DEPLOYMENT..."}
                            </div>
                            <button
                                onClick={() => {
                                    if (stats.active_lure) {
                                        navigator.clipboard.writeText(stats.active_lure);
                                        alert("Lure URL Copied!");
                                    }
                                }}
                                className="bg-green-500 hover:bg-green-400 text-black font-bold px-4 rounded text-xs uppercase tracking-wider"
                            >
                                Copy
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Threat Tiers</label>
                            <div className="flex space-x-2">
                                {["GHOST", "TITAN", "BITB", "TYCOON", "APEX"].map((tier, i) => (
                                    <div key={tier} className={clsx(
                                        "px-3 py-1 rounded-full text-[10px] font-bold border",
                                        i === 1 ? "bg-orange-500/10 text-orange-500 border-orange-500/20" : // Titan
                                            i === 3 ? "bg-blue-500/10 text-blue-500 border-blue-500/20" : // Tycoon
                                                i === 4 ? "bg-purple-500/10 text-purple-500 border-purple-500/20" : // Apex
                                                    "bg-red-900/10 text-red-700 border-red-900/20" // Others
                                    )}>
                                        {tier}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="text-center">
                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Captures</div>
                            <div className="text-3xl font-bold text-white">{stats.active_sessions}</div>
                        </div>

                        <div className="text-center">
                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Status</div>
                            <div className="text-green-500 font-bold uppercase tracking-wider">{stats.status}</div>
                        </div>

                        <button className="border border-white/10 text-zinc-600 hover:text-white px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-colors">
                            Force Verify
                        </button>
                    </div>
                </div>
            </div>
            {/* Phish Template Gallery (Mini) */}
            <div>
                <h3 className="text-red-500 font-bold uppercase tracking-widest text-xs mb-4">Phish Template Gallery</h3>
                <div className="space-y-4">
                    <div>
                        <div className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-2">Banking</div>
                        <div className="bg-[#0f0f14] border border-white/5 p-4 rounded-lg w-48 text-center cursor-pointer hover:border-white/20 transition-all">
                            <div className="text-sm font-bold text-zinc-300">UnionBank_Demo</div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
}
