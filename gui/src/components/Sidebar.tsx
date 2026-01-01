import { LayoutDashboard, Terminal, Ghost, Shield, Settings, Key } from "lucide-react";
import clsx from "clsx";

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
    const navItems = [
        { id: "dashboard", label: "Mission Control", icon: LayoutDashboard },
        { id: "phishlets", label: "Phishlet Studio", icon: Ghost },
        { id: "sessions", label: "Live Sessions", icon: Terminal },
        { id: "lures", label: "Lures & campaigns", icon: Key },
        { id: "defense", label: "Aegis Defense", icon: Shield },
        { id: "settings", label: "Settings", icon: Settings },
    ];

    return (
        <aside className="w-64 bg-sidebar border-r border-white/10 flex flex-col">
            <div className="p-6 flex items-center space-x-3">
                <img src="/src/assets/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
                <div>
                    <h1 className="text-xl font-bold tracking-tighter text-red-500">DISSECTPHISHER</h1>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest leading-none">Ops Console</p>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={clsx(
                            "w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-sm font-medium",
                            activeTab === item.id
                                ? "bg-red-500/10 text-red-500 border border-red-500/20"
                                : "text-zinc-400 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <item.icon size={18} />
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-white/10">
                <div className="flex items-center space-x-3 text-xs text-zinc-500">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span>Core: ONLINE</span>
                </div>
            </div>
        </aside>
    );
}
