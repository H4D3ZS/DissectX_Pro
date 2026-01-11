import React, { useState, useEffect } from 'react';
import { Mail, Settings, Send, Wand2, Play, AlertCircle, Save } from 'lucide-react';
import { api } from '../api';

interface SmtpConfig {
    host: string;
    port: number;
    username: string;
    password: string;
    sender_email: string;
    sender_name: string;
}

const Mailer = () => {
    const [activeTab, setActiveTab] = useState<'campaign' | 'config'>('campaign');
    const [smtp, setSmtp] = useState<SmtpConfig>({
        host: 'smtp.gmail.com',
        port: 587,
        username: '',
        password: '',
        sender_email: '',
        sender_name: 'Security Team'
    });

    const [topic, setTopic] = useState('');
    const [targetUrl, setTargetUrl] = useState('');
    const [preview, setPreview] = useState<{ subject: string; body_html: string } | null>(null);
    const [targets, setTargets] = useState('');
    const [sending, setSending] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const [lures, setLures] = useState<any[]>([]);

    useEffect(() => {
        // Fetch stats to get active lure if available (or fetch /lures)
        // For now, use a placeholder or manual input if fetching fails
        api.get('/overlord/stats').then(res => {
            if (res.data.active_lure) setTargetUrl(res.data.active_lure);
        }).catch(() => { });
    }, []);

    const handleSaveConfig = async () => {
        try {
            await api.post('/config/smtp', smtp);
            alert('SMTP Config Saved');
        } catch (e) {
            alert('Failed to save config');
        }
    };

    const handleGenerate = async () => {
        if (!topic || !targetUrl) return alert("Topic and Target URL required");
        try {
            const res = await api.post('/mailer/preview', {
                topic,
                target_url: targetUrl,
                sender_name: smtp.sender_name
            });
            setPreview(res.data);
        } catch (e) {
            alert('AI Generation Failed');
        }
    };

    const handleSend = async () => {
        if (!preview) return;
        const toList = targets.split('\n').filter(e => e.includes('@'));
        if (toList.length === 0) return alert("No valid targets");

        setSending(true);
        setLogs(prev => [...prev, `Starting campaign for ${toList.length} targets...`]);

        try {
            const res = await api.post('/mailer/send', {
                to: toList,
                subject: preview.subject,
                body_html: preview.body_html
            });
            setLogs(prev => [...prev, `Completed: ${res.data.sent} sent, ${res.data.failed} failed.`]);
        } catch (e) {
            setLogs(prev => [...prev, `Error: ${e}`]);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto text-white">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <Mail className="w-8 h-8 text-green-400" />
                    <h1 className="text-3xl font-bold tracking-tight">LeafMailer <span className="text-green-500">AI</span></h1>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('campaign')}
                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === 'campaign' ? 'bg-green-600' : 'bg-gray-800'}`}
                    >
                        <Send size={18} /> Campaign
                    </button>
                    <button
                        onClick={() => setActiveTab('config')}
                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${activeTab === 'config' ? 'bg-gray-700' : 'bg-gray-800'}`}
                    >
                        <Settings size={18} /> SMTP
                    </button>
                </div>
            </div>

            {activeTab === 'config' && (
                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 space-y-4 max-w-xl">
                    <h2 className="text-xl font-bold mb-4">SMTP Configuration</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Host</label>
                            <input value={smtp.host} onChange={e => setSmtp({ ...smtp, host: e.target.value })} className="w-full bg-black border border-gray-700 rounded p-2" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Port</label>
                            <input type="number" value={smtp.port} onChange={e => setSmtp({ ...smtp, port: parseInt(e.target.value) })} className="w-full bg-black border border-gray-700 rounded p-2" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Username</label>
                            <input value={smtp.username} onChange={e => setSmtp({ ...smtp, username: e.target.value })} className="w-full bg-black border border-gray-700 rounded p-2" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Password</label>
                            <input type="password" value={smtp.password} onChange={e => setSmtp({ ...smtp, password: e.target.value })} className="w-full bg-black border border-gray-700 rounded p-2" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm text-gray-400 mb-1">Sender Email</label>
                            <input value={smtp.sender_email} onChange={e => setSmtp({ ...smtp, sender_email: e.target.value })} className="w-full bg-black border border-gray-700 rounded p-2" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm text-gray-400 mb-1">Sender Name (Alias)</label>
                            <input value={smtp.sender_name} onChange={e => setSmtp({ ...smtp, sender_name: e.target.value })} className="w-full bg-black border border-gray-700 rounded p-2" />
                        </div>
                    </div>
                    <button onClick={handleSaveConfig} className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-bold flex items-center justify-center gap-2">
                        <Save size={18} /> Save Configuration
                    </button>
                </div>
            )}

            {activeTab === 'campaign' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <Wand2 className="text-purple-400" /> 1. Generate Lure
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Target URL (Phishing Link)</label>
                                    <input value={targetUrl} onChange={e => setTargetUrl(e.target.value)} className="w-full bg-black border border-gray-700 rounded p-2" placeholder="http://phish.com..." />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Context / Scenario (AI Prompt)</label>
                                    <textarea
                                        value={topic}
                                        onChange={e => setTopic(e.target.value)}
                                        className="w-full bg-black border border-gray-700 rounded p-2 h-32"
                                        placeholder="E.g. Urgent Payroll Update for Employees. Deadline today."
                                    />
                                </div>
                                <button onClick={handleGenerate} className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-lg font-bold flex items-center justify-center gap-2">
                                    <Wand2 size={18} /> Generate with Siren AI
                                </button>
                            </div>
                        </div>

                        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <Mail className="text-blue-400" /> 3. Launch Campaign
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Targets (One per line)</label>
                                    <textarea
                                        value={targets}
                                        onChange={e => setTargets(e.target.value)}
                                        className="w-full bg-black border border-gray-700 rounded p-2 h-32 font-mono text-sm"
                                        placeholder="victim1@example.com&#10;victim2@example.com"
                                    />
                                </div>
                                <button
                                    onClick={handleSend}
                                    disabled={!preview || sending}
                                    className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 text-lg transition-all
                                ${!preview ? 'bg-gray-700 cursor-not-allowed text-gray-500' : 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/50 hover:scale-[1.02]'}
                            `}
                                >
                                    {sending ? 'Sending...' : <><Play className="fill-current" /> LAUNCH BLAST</>}
                                </button>

                                {logs.length > 0 && (
                                    <div className="mt-4 bg-black/50 p-4 rounded text-xs font-mono text-green-400 max-h-32 overflow-y-auto">
                                        {logs.map((l, i) => <div key={i}>{l}</div>)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 flex flex-col h-full">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <AlertCircle className="text-yellow-400" /> 2. Preview
                        </h2>
                        {preview ? (
                            <div className="flex-1 flex flex-col gap-4">
                                <div className="bg-white text-black p-4 rounded shadow-sm">
                                    <div className="text-sm text-gray-500 border-b border-gray-200 pb-2 mb-2">
                                        <span className="font-bold">Subject:</span> {preview.subject}
                                    </div>
                                    <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: preview.body_html }} />
                                </div>
                                <div className="text-xs text-gray-500 text-center">
                                    Preview of generated HTML email content
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-gray-600 italic border-2 border-dashed border-gray-800 rounded-xl">
                                Generate context to see preview...
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Mailer;
