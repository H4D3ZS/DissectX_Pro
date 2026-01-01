import { useState } from "react";
import { QrCode, Globe, Download, Save } from "lucide-react";
import { api } from "../api";
import clsx from "clsx";

export default function Workbench() {
    const [activeTab, setActiveTab] = useState("qr");
    const [loading, setLoading] = useState(false);

    // QR State
    const [qrUrl, setQrUrl] = useState("https://example.com");
    const [qrImage, setQrImage] = useState<string | null>(null);

    // BitB State
    const [bitbDomain, setBitbDomain] = useState("google.com");
    const [bitbTitle, setBitbTitle] = useState("Sign In");

    const generateQr = async () => {
        setLoading(true);
        try {
            // Because api.get expects JSON, and we want blob/image?
            // Actually implementation in Rust returns raw bytes or Base64.
            // Let's assume endpoint returns a JSON with `{ image: "base64..." }` or raw.
            // Admin API for QR: `medusa_qr` -> Returns PNG bytes.
            const res = await api.get("/medusa/qr", {
                params: { url: qrUrl },
                responseType: "blob"
            });
            const url = URL.createObjectURL(res.data);
            setQrImage(url);
        } catch (err) {
            console.error(err);
            alert("Failed to Generate QR");
        } finally {
            setLoading(false);
        }
    };

    const generateBitb = async () => {
        setLoading(true);
        try {
            await api.get("/medusa/bitb", {
                params: { domain: bitbDomain, title: bitbTitle }
            });
            alert("BitB Template Generated (Check Server Assets)");
        } catch (err) {
            console.error(err);
            alert("Failed to Generate BitB");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header>
                <h2 className="text-3xl font-bold text-white mb-2">Workbench</h2>
                <p className="text-zinc-400">Lure fabrication and generation tools.</p>
            </header>

            {/* Tabs */}
            <div className="flex space-x-1 border-b border-white/10">
                <button
                    onClick={() => setActiveTab("qr")}
                    className={clsx("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "qr" ? "border-purple-500 text-purple-500" : "border-transparent text-zinc-500 hover:text-white")}
                >
                    <div className="flex items-center space-x-2">
                        <QrCode size={16} />
                        <span>Medusa QR</span>
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab("bitb")}
                    className={clsx("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "bitb" ? "border-purple-500 text-purple-500" : "border-transparent text-zinc-500 hover:text-white")}
                >
                    <div className="flex items-center space-x-2">
                        <Globe size={16} />
                        <span>Browser-in-the-Browser</span>
                    </div>
                </button>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Controls */}
                <div className="bg-sidebar border border-white/5 rounded-xl p-8">
                    {activeTab === "qr" ? (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Target URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:border-purple-500/50 focus:outline-none"
                                    value={qrUrl}
                                    onChange={(e) => setQrUrl(e.target.value)}
                                />
                            </div>
                            <button
                                onClick={generateQr}
                                disabled={loading}
                                className="w-full h-12 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors disabled:opacity-50"
                            >
                                {loading ? "Generating..." : "Generate Code"}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Spoof Domain</label>
                                <input
                                    type="text"
                                    className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:border-purple-500/50 focus:outline-none"
                                    value={bitbDomain}
                                    onChange={(e) => setBitbDomain(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Window Title</label>
                                <input
                                    type="text"
                                    className="w-full bg-[#0f0f14] border border-white/10 rounded-lg px-4 py-3 text-white focus:border-purple-500/50 focus:outline-none"
                                    value={bitbTitle}
                                    onChange={(e) => setBitbTitle(e.target.value)}
                                />
                            </div>
                            <button
                                onClick={generateBitb}
                                disabled={loading}
                                className="w-full h-12 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                            >
                                <Download size={16} />
                                <span>{loading ? "Building..." : "Build Packages"}</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Preview */}
                <div className="bg-[#0f0f14] border border-white/5 rounded-xl flex items-center justify-center p-8 relative overflow-hidden">
                    {activeTab === "qr" && qrImage ? (
                        <div className="text-center">
                            <img src={qrImage} alt="QR Code" className="w-64 h-64 border-4 border-white p-2 bg-white rounded-lg" />
                            <button className="mt-4 text-xs text-zinc-500 hover:text-white flex items-center justify-center space-x-2 w-full">
                                <Save size={14} />
                                <span>Right Click to Save</span>
                            </button>
                        </div>
                    ) : (
                        <div className="text-zinc-600 text-center">
                            <div className="mb-4 flex justify-center">
                                {activeTab === "qr" ? <QrCode size={48} /> : <Globe size={48} />}
                            </div>
                            <p>Preview Area</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
