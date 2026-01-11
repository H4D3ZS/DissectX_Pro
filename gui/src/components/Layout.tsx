import { LayoutDashboard, Zap, Shield, Terminal, Settings, LogOut, Skull, Users, Ghost, Search, Mail } from "lucide-react";

// ...

import clsx from "clsx";

interface LayoutProps {
    children: React.ReactNode;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    onLogout: () => void;
}

export default function Layout({ children, activeTab, setActiveTab, onLogout }: LayoutProps) {
    const navItems = [
        { id: "dashboard", label: "Mission Control", icon: LayoutDashboard },
        { id: "campaigns", label: "Campaigns", icon: Users },
        { id: "phishlets", label: "Phishing Studio", icon: Ghost },
        { id: "mailer", label: "LeafMailer", icon: Mail },
        { id: "defense", label: "Defenses", icon: Shield },
        { id: "arsenal", label: "Arsenal", icon: Zap },
        { id: "workbench", label: "Workbench", icon: Terminal },
        { id: "venom", label: "Venom SEO", icon: Search },
        { id: "rondo", label: "Project Rondo", icon: Skull },
        { id: "sessions", label: "Harvest Feed", icon: Users },
        { id: "config", label: "Settings", icon: Settings },
    ];

    return (
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden font-sans">
            {/* Horizontal Header */}
            <header className="h-16 border-b border-white/10 bg-background flex items-center justify-between px-6 z-50">
                <div className="flex items-center space-x-8">
                    {/* Logo Area */}
                    <div className="flex items-center space-x-2">
                        <h1 className="text-xl font-black text-red-600 tracking-wider">EVILGINX</h1>
                    </div>

                    {/* Navigation */}
                    <nav className="flex items-center space-x-1">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={clsx(
                                    "px-4 py-2 rounded text-sm font-medium transition-colors",
                                    activeTab === item.id
                                        ? "bg-white/10 text-white"
                                        : "text-zinc-500 hover:text-white hover:bg-white/5"
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Status Bar */}
                <div className="flex items-center space-x-6 text-xs font-medium tracking-wide">
                    <div className="flex items-center space-x-2 text-green-500">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span>ONLINE</span>
                    </div>
                    <button onClick={onLogout} className="text-zinc-500 hover:text-white transition-colors uppercase flex items-center gap-2">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-auto">
                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
