import { useState } from "react";
import { Search, Eye, ChevronRight } from "lucide-react";
import { api } from "../api";

export default function Venom() {
    // Cloaking State
    const [safeRef, setSafeRef] = useState("");
    const [moneyRef, setMoneyRef] = useState("");
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            await api.post("/venom/generate", {
                safe_le: safeRef, // Safe Page (Low Entropy)
                money_he: moneyRef // Money Page (High Entropy)
            });
            alert("Cloaking Script Generated & Injected");
        } catch (err) {
            console.error(err);
            alert("Generation Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header>
                <h2 className="text-3xl font-bold text-white mb-2">Venom SEO</h2>
                <p className="text-zinc-400">Search Engine Cloaking & Optimization.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-sidebar border border-white/5 rounded-xl p-8 space-y-6">
                    <div className="flex items-center space-x-3 mb-6">
                        <Search className="text-green-500" />
                        <h3 className="text-lg font-bold">Cloaking Generator</h3>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Safe Page (Crawler Target)</label>
                        <input
                            type="text"
                            placeholder="https://wikipedia.org/wiki/Safe_Topic"
                            className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:border-green-500/50 focus:outline-none"
                            value={safeRef}
                            onChange={(e) => setSafeRef(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Money Page (Victim Target)</label>
                        <input
                            type="text"
                            placeholder="https://micrsoft-login.com"
                            className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:border-green-500/50 focus:outline-none"
                            value={moneyRef}
                            onChange={(e) => setMoneyRef(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="w-full h-12 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors disabled:opacity-50"
                    >
                        {loading ? "Injecting..." : "Deploy Cloak"}
                    </button>
                </div>

                {/* Analysis / Info */}
                <div className="bg-sidebar border border-white/5 rounded-xl p-8">
                    <div className="flex items-center space-x-3 mb-6">
                        <Eye className="text-blue-500" />
                        <h3 className="text-lg font-bold">Chameleon Analysis</h3>
                    </div>
                    <p className="text-zinc-500 text-sm mb-6">
                        Automatically analyze target site structures to adapt lure content dynamically.
                    </p>

                    <div className="bg-[#0f0f14] p-4 rounded-lg border border-white/5 space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-400">Heuristic Engine</span>
                            <span className="text-green-500 font-mono">Active</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-400">Fingerprint DB</span>
                            <span className="text-blue-500 font-mono">Loaded (v2.1)</span>
                        </div>
                    </div>

                    <button className="mt-6 w-full py-3 border border-white/10 hover:bg-white/5 rounded-lg text-sm text-zinc-400 hover:text-white transition-colors flex items-center justify-center space-x-2">
                        <span>Run Full Audit</span>
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}
