import React, { useState, useEffect } from 'react';

// Reusing some UI components from Dashboard/Phishlets if avail, or building new.
// Assuming Tailwind is available.

export default function Overlord() {
    const [stats, setStats] = useState({ active_sessions: 0, total_campaigns: 0, captured_creds: 0 });
    const [campaigns, setCampaigns] = useState([]);
    const [loot, setLoot] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            const res = await fetch('/api/overlord/stats', { headers: { 'X-API-Key': localStorage.getItem('token') } });
            if (res.ok) setStats(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchCampaigns = async () => {
        try {
            const res = await fetch('/api/overlord/campaigns', { headers: { 'X-API-Key': localStorage.getItem('token') } });
            if (res.ok) setCampaigns(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchLoot = async () => {
        try {
            const res = await fetch('/api/overlord/loot', { headers: { 'X-API-Key': localStorage.getItem('token') } });
            if (res.ok) setLoot(await res.json());
        } catch (e) { console.error(e); }
    };

    const refreshAll = async () => {
        await Promise.all([fetchStats(), fetchCampaigns(), fetchLoot()]);
        setLoading(false);
    };

    useEffect(() => {
        refreshAll();
        const interval = setInterval(refreshAll, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="p-8 text-white">Initializing Overlord Link...</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-6 font-mono">
            <header className="mb-8 flex justify-between items-center border-b border-gray-700 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-red-500 tracking-wider">OVERLORD</h1>
                    <p className="text-gray-400 text-sm mt-1">Unified Command & Control Interface</p>
                </div>
                <div className="flex gap-4">
                    <div className="text-right">
                        <div className="text-xs text-gray-500">SYSTEM STATUS</div>
                        <div className="text-green-500 font-bold">OPERATIONAL</div>
                    </div>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <StatCard title="ACTIVE CAMPAIGNS" value={stats.total_campaigns} color="text-blue-400" />
                <StatCard title="LIVE SESSIONS" value={stats.active_sessions} color="text-yellow-400" animate={stats.active_sessions > 0} />
                <StatCard title="CAPTURED CREDS" value={stats.captured_creds} color="text-red-500" />
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

                {/* Hydra Campaigns */}
                <div className="bg-gray-800 rounded-lg border border-gray-700 p-5">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        HYDRA GRID
                    </h2>
                    <div className="space-y-3">
                        {campaigns.length === 0 ? <div className="text-gray-500 italic">No active campaigns.</div> :
                            campaigns.map((c, i) => (
                                <div key={i} className="flex justify-between items-center bg-gray-900/50 p-3 rounded border border-gray-700 hover:border-gray-500 transition-colors">
                                    <div>
                                        <div className="font-bold text-lg">{c.subdomain}</div>
                                        <div className="text-xs text-gray-400">{c.target} • {c.lure_path}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-xs font-bold px-2 py-1 rounded ${c.status === 'active' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                                            {c.status.toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </div>

                {/* Loot Feed */}
                <div className="bg-gray-800 rounded-lg border border-gray-700 p-5 flex flex-col h-[500px]">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                        LOOT FEED
                    </h2>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {loot.length === 0 ? <div className="text-gray-500 italic">Awaiting inputs...</div> :
                            loot.filter(s => s.username).map((s, i) => (
                                <div key={i} className="bg-gray-900 p-3 rounded border-l-4 border-red-500">
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>{new Date(s.created_at * 1000).toLocaleTimeString()}</span>
                                        <span>{s.remote_ip}</span>
                                    </div>
                                    <div className="font-bold text-white mb-1">{s.phishlet}</div>
                                    <div className="flex flex-col gap-1 text-sm">
                                        <div className="flex gap-2">
                                            <span className="text-gray-400 w-16">USER:</span>
                                            <span className="text-cyan-300 select-all">{s.username}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <span className="text-gray-400 w-16">PASS:</span>
                                            <span className="text-yellow-300 select-all blur-sm hover:blur-none transition-all cursor-pointer">{s.password || "N/A"}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </div>

            </div>
        </div>
    );
}

function StatCard({ title, value, color, animate }) {
    return (
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                {/* Icon Placeholder */}
            </div>
            <div className="text-xs text-gray-400 font-bold mb-1 tracking-widest">{title}</div>
            <div className={`text-4xl font-mono font-bold ${color} ${animate ? 'animate-pulse' : ''}`}>
                {value}
            </div>
        </div>
    )
}
