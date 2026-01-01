import { useEffect, useState } from "react";
import { Ghost, ShieldAlert, Monitor, BookOpen, Facebook, Bitcoin } from "lucide-react";
import { api } from "../api";
import clsx from "clsx";

interface Phishlet {
    name: string;
    status: string;
}

export default function Phishlets() {
    const [phishlets, setPhishlets] = useState<Phishlet[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = useState(true);
    const [targetUrl, setTargetUrl] = useState("");

    useEffect(() => {
        fetchPhishlets();
    }, []);

    const fetchPhishlets = async () => {
        try {
            const res = await api.get("/phishlets");
            setPhishlets(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleInstantDeploy = async () => {
        if (!targetUrl) return;
        try {
            await api.post("/phishlets/instant", { url: targetUrl });
            alert("Proxy Deployed: " + targetUrl);
            fetchPhishlets();
            setTargetUrl("");
        } catch (err) {
            alert("Deployment Failed");
        }
    };

    // Placeholder Data for Official Templates (as per screenshot)
    const officialTemplates = [
        { name: "Microsoft", category: "ENTERPRISE", icon: Monitor, color: "text-blue-400" },
        { name: "Citibank", category: "BANKING", icon: BookOpen, color: "text-yellow-400" }, // Using BookOpen as generic bank icon replacer
        { name: "Facebook", category: "SOCIAL", icon: Facebook, color: "text-blue-600" },
        { name: "Binance", category: "CRYPTO", icon: Bitcoin, color: "text-yellow-500" },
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
                    Refresh Library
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
                        className="bg-red-600 hover:bg-red-500 text-white font-bold px-8 py-4 rounded-lg uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)]"
                    >
                        Deploy Proxy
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

                        <button className="w-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-3 rounded uppercase tracking-wider transition-colors">
                            Launch Campaign
                        </button>
                    </div>
                ))}
            </div>

            {/* Active Proxies Section (User's Existing Phishlets) */}
            {phishlets.length > 0 && (
                <div>
                    <h3 className="text-zinc-500 font-bold uppercase tracking-wider mb-6 text-sm">Active Proxies</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {phishlets.map((p) => (
                            <div key={p.name} className="bg-sidebar border border-white/5 rounded-xl p-6 flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-green-500/10 p-2 rounded-full">
                                        <Ghost className="text-green-500" size={20} />
                                    </div>
                                    <div>
                                        <span className="block font-bold capitalize">{p.name}</span>
                                        <div className="flex items-center space-x-2 text-[10px] text-green-500 uppercase tracking-widest">
                                            <ShieldAlert size={10} />
                                            <span>Active</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
