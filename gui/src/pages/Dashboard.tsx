import { useEffect, useState } from "react";
import { Activity, Users, ShieldAlert, Key } from "lucide-react";
import { fetchStats } from "../api";

export default function Dashboard() {
    const [statsData, setStatsData] = useState({
        active_sessions: 0,
        captured_creds: 0,
        total_campaigns: 0,
        botnet_size: 0,
        avg_victim_score: 0,
        domain_health: "Good"
    });

    useEffect(() => {
        fetchStats().then(setStatsData);
        const interval = setInterval(() => fetchStats().then(setStatsData), 5000);
        return () => clearInterval(interval);
    }, []);

    const stats = [
        { label: "Active Sessions", value: statsData.active_sessions.toString(), icon: Users, color: "text-blue-500" },
        { label: "Captured Creds", value: statsData.captured_creds.toString(), icon: Key, color: "text-green-500" },
        { label: "Botnet Fleet", value: statsData.botnet_size.toString(), icon: ShieldAlert, color: "text-red-500" },
        { label: "Avg Victim Score", value: statsData.avg_victim_score.toString(), icon: Activity, color: "text-purple-500" },
    ];

    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-3xl font-bold">Overview</h2>
                <p className="text-zinc-400">System metrics and live telemetry.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-sidebar border border-white/5 p-6 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-zinc-400 text-sm">{stat.label}</span>
                            <stat.icon className={stat.color} size={20} />
                        </div>
                        <div className="text-3xl font-bold">{stat.value}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-sidebar border border-white/5 rounded-xl p-6 h-96">
                    <h3 className="text-lg font-semibold mb-4">Live Traffic</h3>
                    <div className="flex items-center justify-center h-full text-zinc-500">
                        [Chart Placeholder]
                    </div>
                </div>

                <div className="bg-sidebar border border-white/5 rounded-xl p-6 h-96">
                    <h3 className="text-lg font-semibold mb-4">Recent Events</h3>
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="flex items-center justify-between text-sm">
                                <span className="text-zinc-300">Session #10{i} initialized</span>
                                <span className="text-zinc-500 text-xs">2m ago</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
