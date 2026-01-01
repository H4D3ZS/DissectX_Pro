import { useEffect, useState } from "react";
import { Users, Plus, Shield, Globe } from "lucide-react";
import { api } from "../api";

interface Campaign {
    id: string;
    name: string;
    status: string;
    targets: number;
}

export default function Campaigns() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [showCreate, setShowCreate] = useState(false);

    // Create Form
    const [newName, setNewName] = useState("");
    const [newGeo, setNewGeo] = useState("");

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        try {
            const res = await api.get("/overlord/campaigns");
            // Mock result handling if API returns wrapped data
            if (Array.isArray(res.data)) {
                setCampaigns(res.data);
            } else {
                setCampaigns([]);
            }
        } catch (err) {
            console.error("Failed to fetch campaigns", err);
        }
    };

    const handleCreate = async () => {
        try {
            await api.post("/hydra/campaigns/create", {
                name: newName,
                allowed_countries: newGeo.split(",").map(s => s.trim()).filter(s => s.length > 0)
            });
            setShowCreate(false);
            setNewName("");
            fetchCampaigns();
        } catch (err) {
            alert("Failed to create campaign");
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Campaigns</h2>
                    <p className="text-zinc-400">Manage active Hydra operations.</p>
                </div>
                <button
                    onClick={() => setShowCreate(!showCreate)}
                    className="bg-red-600 hover:bg-red-500 px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-colors flex items-center space-x-2"
                >
                    <Plus size={16} />
                    <span>New Operation</span>
                </button>
            </header>

            {/* Create Form */}
            {showCreate && (
                <div className="bg-sidebar border border-red-500/30 rounded-xl p-6 mb-8 animate-in fade-in slide-in-from-top-4">
                    <h3 className="font-bold text-lg mb-4">Initialize Hydra Operation</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Operation Name</label>
                            <input
                                className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500"
                                placeholder="OP_RED_DAWN"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Geo-Fencing (ISO Codes)</label>
                            <input
                                className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500"
                                placeholder="US, UK, CA"
                                value={newGeo}
                                onChange={(e) => setNewGeo(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4">
                        <button onClick={() => setShowCreate(false)} className="text-zinc-500 hover:text-white text-sm font-bold">Cancel</button>
                        <button onClick={handleCreate} className="bg-white text-black px-6 py-2 rounded font-bold text-sm hover:bg-gray-200">Launch</button>
                    </div>
                </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 gap-4">
                {campaigns.length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
                        <Users className="mx-auto text-zinc-600 mb-4" size={48} />
                        <h3 className="text-zinc-500 font-bold">No Active Operations</h3>
                        <p className="text-zinc-600 text-sm">Initialize a new campaign to begin.</p>
                    </div>
                ) : (
                    campaigns.map((c, i) => (
                        <div key={i} className="bg-sidebar border border-white/5 rounded-xl p-6 flex justify-between items-center hover:border-white/10 transition-colors">
                            <div>
                                <h4 className="font-bold text-lg">{c.name || "Unnamed Operation"}</h4>
                                <div className="flex items-center space-x-4 text-xs text-zinc-500 mt-2">
                                    <div className="flex items-center space-x-1">
                                        <Globe size={12} />
                                        <span>Global Reach</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <Shield size={12} />
                                        <span>Hydra Protected</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-6">
                                <div className="text-right">
                                    <div className="text-2xl font-mono font-bold text-white">{c.targets || 0}</div>
                                    <div className="text-[10px] uppercase tracking-widest text-zinc-500">Targets</div>
                                </div>
                                <div className="h-10 w-[1px] bg-white/10" />
                                <div className="bg-green-500/10 text-green-500 text-xs font-bold px-3 py-1 rounded uppercase tracking-wider">
                                    Active
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
