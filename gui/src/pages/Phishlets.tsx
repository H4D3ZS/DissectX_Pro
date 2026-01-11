import { useEffect, useState } from "react";
import { Ghost, ShieldAlert, Monitor, BookOpen, Facebook, Bitcoin, MoreHorizontal } from "lucide-react";
import { PhishletService, Phishlet } from "../services/PhishletService";
import clsx from "clsx";

export default function Phishlets() {
    const [phishlets, setPhishlets] = useState<Phishlet[]>([]);
    const [loading, setLoading] = useState(true);
    const [targetUrl, setTargetUrl] = useState("");

    useEffect(() => {
        fetchPhishlets();
    }, []);

    const fetchPhishlets = async () => {
        try {
            const data = await PhishletService.getAll();
            setPhishlets(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const [isDeploying, setIsDeploying] = useState(false);

    const handleInstantDeploy = async () => {
        if (!targetUrl) return;
        setIsDeploying(true);
        try {
            await PhishletService.deployInstant(targetUrl);
            alert(`Proxy Deployed Successfully: ${targetUrl}\n\nCheck "Mission Control" for real-time logs.`);
            fetchPhishlets();
            setTargetUrl("");
        } catch (err) {
            console.error("Instant deploy error:", err);
            alert("Deployment Failed: " + (err instanceof Error ? err.message : "Unknown Error"));
        } finally {
            setIsDeploying(false);
        }
    };

    const handleDeployTemplate = async (name: string) => {
        try {
            const res = await PhishletService.deploy(name.toLowerCase());
            alert(`Template Deployed: ${res.name}\nLanding: ${res.landing_url}`);
            fetchPhishlets();
        } catch (err) {
            console.error(err);
            alert("Template Deployment Failed");
        }
    };

    // Official Templates
    const officialTemplates = [
        { name: "microsoft", category: "ENTERPRISE", icon: Monitor, color: "text-blue-400" },
        { name: "citibank", category: "BANKING", icon: BookOpen, color: "text-yellow-400" },
        { name: "facebook", category: "SOCIAL", icon: Facebook, color: "text-blue-600" },
        { name: "binance", category: "CRYPTO", icon: Bitcoin, color: "text-yellow-500" },
    ];

    return (
        <div className="space-y-12">

            {/* Header Section */}
            <div className="flex justify-between items-end">
                <h2 className="text-xl font-bold tracking-wider uppercase text-white">Phishing Template Studio</h2>
                <button
                    onClick={fetchPhishlets}
                    className="text-xs font-bold text-zinc-500 hover:text-white uppercase tracking-widest transition-colors"
                >
                    {loading ? "Refreshing..." : "Refresh Library"}
                </button>
            </div>

            {/* Instant Multi-Phish Bar */}
            <div className="bg-[#1a1b26] border border-white/5 rounded-xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-red-600/50" />
                <h3 className="text-red-500 font-bold uppercase tracking-wider mb-2">Instant Multi-Phish</h3>
                <p className="text-zinc-400 text-sm mb-6">Enter any target URL to instantly generate a MITM proxy configuration.</p>

                <div className="flex space-x-4">
                    <input
                        type="text"
                        value={targetUrl}
                        onChange={(e) => setTargetUrl(e.target.value)}
                        placeholder="https://example.com/login"
                        className="flex-1 bg-[#0f0f14] border border-white/10 rounded-lg px-6 py-4 text-white focus:outline-none focus:border-red-500/50 transition-all font-mono text-sm"
                    />
                    <button
                        onClick={handleInstantDeploy}
                        disabled={isDeploying}
                        className={clsx(
                            "bg-red-600 hover:bg-red-500 text-white font-bold px-8 py-4 rounded-lg uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)]",
                            isDeploying && "opacity-50 cursor-not-allowed animate-pulse"
                        )}
                    >
                        {isDeploying ? "Deploying..." : "Deploy Proxy"}
                    </button>
                </div>
            </div>

            {/* Official Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {officialTemplates.map((t) => (
                    <div key={t.name} className="bg-[#1a1b26] border border-white/5 rounded-xl p-6 hover:border-white/10 transition-all group relative overflow-hidden">
                        <div className="absolute top-4 right-4 text-[10px] font-bold text-zinc-600 bg-black/30 px-2 py-1 rounded border border-white/5 group-hover:text-zinc-400 group-hover:border-white/10 transition-colors uppercase tracking-widest">
                            {t.category}
                        </div>

                        <div className="mb-6 mt-2">
                            <t.icon className={clsx("w-10 h-10", t.color)} />
                        </div>

                        <h3 className="font-bold text-xl text-white mb-1 uppercase tracking-wide">{t.name}</h3>
                        <p className="text-xs text-zinc-500 font-medium mb-6">Official Template v2.3</p>

                        <button
                            onClick={() => handleDeployTemplate(t.name)}
                            className="w-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-3 rounded uppercase tracking-wider transition-colors"
                        >
                            Launch Campaign
                        </button>
                    </div>
                ))}
            </div>

            {/* Active Proxies Section */}
            {phishlets.length > 0 && (
                <div>
                    <h3 className="text-zinc-500 font-bold uppercase tracking-wider mb-6 text-sm">Active Proxies</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {phishlets.map((p) => (
                            <div key={p.name} className="bg-sidebar border border-white/5 rounded-xl p-6 flex items-center justify-between group/card">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-green-500/10 p-2 rounded-full">
                                        <Ghost className="text-green-500" size={20} />
                                    </div>
                                    <div>
                                        <span className="block font-bold capitalize text-white">{p.name}</span>
                                        <div className="flex items-center space-x-3 mt-1">
                                            <div className="flex items-center space-x-1 text-[10px] text-green-500 uppercase tracking-widest bg-green-500/10 px-2 py-0.5 rounded">
                                                <ShieldAlert size={10} />
                                                <span>Active</span>
                                            </div>
                                            {p.login ? (
                                                <span className="text-xs text-zinc-500 font-mono truncate max-w-[200px]" title={`https://${p.login.domain}${p.login.path}`}>
                                                    {p.login.domain}
                                                </span>
                                            ) : <span className="text-xs text-zinc-600 italic">No domain</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2 opacity-0 group-hover/card:opacity-100 transition-opacity">
                                    {p.login && (
                                        <button
                                            onClick={() => {
                                                const url = `https://${p.login.domain}${p.login.path}`;
                                                navigator.clipboard.writeText(url);
                                                alert("Lure URL Copied: " + url);
                                            }}
                                            className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                            title="Copy Link"
                                        >
                                            <BookOpen size={16} />
                                        </button>
                                    )}
                                    <button className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                                        <MoreHorizontal size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
