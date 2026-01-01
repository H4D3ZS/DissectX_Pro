import { useState } from "react";
import { MessageSquare, Mic, Send, Play } from "lucide-react";
import { api } from "../api";
import clsx from "clsx";

export default function Arsenal() {
    const [activeTab, setActiveTab] = useState("smish");
    const [loading, setLoading] = useState(false);

    // Smishing State
    const [smishNumbers, setSmishNumbers] = useState("");
    const [smishMessage, setSmishMessage] = useState("");
    const [smishProvider, setSmishProvider] = useState("twilio");

    // Voice State
    const [voiceText, setVoiceText] = useState("");
    const [voiceId, setVoiceId] = useState("default");

    const handleSmish = async () => {
        setLoading(true);
        try {
            const numbers = smishNumbers.split("\n").filter(n => n.trim().length > 0);
            await api.post("/action/smish", {
                numbers,
                message: smishMessage,
                config: { provider: smishProvider }
            });
            alert(`Broadcast Sent to ${numbers.length} targets.`);
        } catch (err) {
            console.error(err);
            alert("Broadcast Failed");
        } finally {
            setLoading(false);
        }
    };

    const handleVoice = async () => {
        setLoading(true);
        try {
            await api.post("/action/voice", {
                text: voiceText,
                voice_id: voiceId
            });
            alert("Voice Call Initiated");
        } catch (err) {
            console.error(err);
            alert("Voice Action Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header>
                <h2 className="text-3xl font-bold text-white mb-2">Arsenal</h2>
                <p className="text-zinc-400">Advanced delivery and interaction tools.</p>
            </header>

            {/* Tabs */}
            <div className="flex space-x-1 border-b border-white/10">
                <button
                    onClick={() => setActiveTab("smish")}
                    className={clsx("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "smish" ? "border-red-500 text-red-500" : "border-transparent text-zinc-500 hover:text-white")}
                >
                    <div className="flex items-center space-x-2">
                        <MessageSquare size={16} />
                        <span>Smishing</span>
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab("voice")}
                    className={clsx("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "voice" ? "border-red-500 text-red-500" : "border-transparent text-zinc-500 hover:text-white")}
                >
                    <div className="flex items-center space-x-2">
                        <Mic size={16} />
                        <span>Valkyrie Voice</span>
                    </div>
                </button>
            </div>

            {/* Content */}
            <div className="max-w-2xl bg-sidebar border border-white/5 rounded-xl p-8">
                {activeTab === "smish" ? (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Target Numbers (One per line)</label>
                            <textarea
                                className="w-full h-32 bg-[#0f0f14] border border-white/10 rounded-lg p-4 text-white text-sm font-mono focus:border-red-500/50 focus:outline-none"
                                placeholder={"+15550101\n+15550102"}
                                value={smishNumbers}
                                onChange={(e) => setSmishNumbers(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Message Body</label>
                            <textarea
                                className="w-full h-24 bg-[#0f0f14] border border-white/10 rounded-lg p-4 text-white text-sm focus:border-red-500/50 focus:outline-none"
                                placeholder="Security Alert: Your account has been compromised. Verify at: https://secure.com"
                                value={smishMessage}
                                onChange={(e) => setSmishMessage(e.target.value)}
                            />
                        </div>

                        <div className="flex items-end space-x-4">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Provider</label>
                                <select
                                    className="w-full bg-[#0f0f14] border border-white/10 rounded-lg h-12 px-4 text-white text-sm"
                                    value={smishProvider}
                                    onChange={(e) => setSmishProvider(e.target.value)}
                                >
                                    <option value="twilio">Twilio</option>
                                    <option value="adb">ADB (Android Debug Bridge)</option>
                                </select>
                            </div>
                            <button
                                onClick={handleSmish}
                                disabled={loading}
                                className="h-12 px-8 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center space-x-2"
                            >
                                <Send size={16} />
                                <span>{loading ? "Sending..." : "Broadcast"}</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Voice Script</label>
                            <textarea
                                className="w-full h-32 bg-[#0f0f14] border border-white/10 rounded-lg p-4 text-white text-sm focus:border-red-500/50 focus:outline-none"
                                placeholder="This is an automated security call from your bank. Please verify the login attempt..."
                                value={voiceText}
                                onChange={(e) => setVoiceText(e.target.value)}
                            />
                        </div>

                        <div className="flex items-end space-x-4">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Voice Clone ID</label>
                                <select
                                    className="w-full bg-[#0f0f14] border border-white/10 rounded-lg h-12 px-4 text-white text-sm"
                                    value={voiceId}
                                    onChange={(e) => setVoiceId(e.target.value)}
                                >
                                    <option value="default">Standard Automation</option>
                                    <option value="rachel">Rachel (US English)</option>
                                    <option value="josh">Josh (US English)</option>
                                </select>
                            </div>
                            <button
                                onClick={handleVoice}
                                disabled={loading}
                                className="h-12 px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center space-x-2"
                            >
                                <Play size={16} />
                                <span>{loading ? "Processing..." : "Initiate Call"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
