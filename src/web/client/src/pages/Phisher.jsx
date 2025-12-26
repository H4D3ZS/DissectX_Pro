import React, { useState, useEffect, useRef } from 'react';
import socket from '../utils/socket';

function Phisher() {
    // --- STATE ---
    const [targetUrl, setTargetUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle, cloning, active, error
    const [statusMessage, setStatusMessage] = useState('SYSTEM READY');
    const [logs, setLogs] = useState([]);
    const [credentials, setCredentials] = useState([]);
    const [lureUrl, setLureUrl] = useState(null);
    const [showSettings, setShowSettings] = useState(false);
    const [config, setConfig] = useState({ pinggy_token: '', ngrok_token: '' });

    // Config Toggles
    const [vpsMode, setVpsMode] = useState(false);
    const [localMode, setLocalMode] = useState(false);
    const [cloneMode, setCloneMode] = useState(false);
    const [customDomain, setCustomDomain] = useState('');

    // Verification
    const [verifying, setVerifying] = useState(false);
    const [verifyResult, setVerifyResult] = useState(null);

    // UI State
    const [activeTab, setActiveTab] = useState('web'); // 'web', 'smishing', 'puppeteer'

    // Smishing State
    const [smishMsg, setSmishMsg] = useState('Security Alert: Your account invalid. Verify at: {lure}');
    const [smishNumbers, setSmishNumbers] = useState('');
    const [smsProvider, setSmsProvider] = useState('adb'); // adb, twilio, semaphore
    const [smsConfig, setSmsConfig] = useState({ key: '', user: '', sender: '' });

    // Puppeteer State
    const [puppeteerSessions, setPuppeteerSessions] = useState({});
    const [activeVictimSid, setActiveVictimSid] = useState(null);
    const [chatInput, setChatInput] = useState('');

    const logsEndRef = useRef(null);
    const chatEndRef = useRef(null);

    // --- EFFECTS ---
    useEffect(() => {
        const fetchCreds = async () => {
            try {
                const res = await fetch('/api/phisher/credentials');
                if (res.ok) {
                    const data = await res.json();
                    setCredentials(data);
                }
            } catch (e) {
                console.error("Poll error", e);
            }
        };

        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/settings');
                if (res.ok) {
                    const data = await res.json();
                    setConfig(prev => ({ ...prev, ...data }));
                }
            } catch (e) {
                console.error("Settings error", e);
            }
        };

        const interval = setInterval(fetchCreds, 3000);
        fetchCreds();
        fetchSettings();

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        // Log Handler
        const handleLog = (msg) => {
            const text = typeof msg === 'string' ? msg : (msg.data || JSON.stringify(msg));
            setLogs(prev => {
                const newLogs = [...prev, text];
                if (newLogs.length > 50) return newLogs.slice(newLogs.length - 50);
                return newLogs;
            });

            if (text.includes("Phishing Site Active") || text.includes("PUBLIC PHISHING URL") || text.includes("LURE_URL:") || text.includes("Ngrok URL ACTIVE")) {
                setStatus('active');
                setStatusMessage('SESSION ACTIVE // LISTENING');
                const urlMatch = text.match(/(https?:\/\/[^\s]+)/);
                if (urlMatch) setLureUrl(urlMatch[0]);
            }
            if (logsEndRef.current) logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        };

        socket.on('log', handleLog);

        // Puppeteer Handlers
        socket.on('puppeteer_victim_joined', (data) => {
            setPuppeteerSessions(prev => ({ ...prev, [data.sid]: data }));
            // Auto-select if first
            setActiveVictimSid(prev => prev || data.sid);
            // Alert
            const audio = new Audio('/notification.mp3'); // Optional
            audio.play().catch(e => { });
        });

        socket.on('puppeteer_victim_left', (data) => {
            setPuppeteerSessions(prev => {
                const newS = { ...prev };
                delete newS[data.sid];
                // If active left, unselect
                if (activeVictimSid === data.sid) setActiveVictimSid(null);
                return newS;
            });
        });

        socket.on('puppeteer_new_msg', (data) => {
            // data: {sid, msg: {from, text, timestamp}}
            setPuppeteerSessions(prev => {
                const session = prev[data.sid];
                if (!session) return prev; // Should have been created on join

                const newLog = [...session.log, data.msg];
                return { ...prev, [data.sid]: { ...session, log: newLog } };
            });
            if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        });

        return () => {
            socket.off('log', handleLog);
            socket.off('puppeteer_victim_joined');
            socket.off('puppeteer_victim_left');
            socket.off('puppeteer_new_msg');
        };
    }, [activeVictimSid]);

    // --- HANDLERS ---
    const saveSettings = async () => {
        try {
            await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });
            setShowSettings(false);
            setLogs(prev => [...prev, `[*] Configuration Saved.`]);
        } catch (e) {
            console.error("Save error", e);
        }
    };

    const handleAutoPhish = async () => {
        if (!targetUrl) return;
        setStatus('cloning');
        setStatusMessage('INITIALIZING ATTACK VECTOR...');
        setLureUrl(null);
        setLogs(prev => [...prev, `[*] Initiating Auto-Phish for: ${targetUrl}`]);

        try {
            const response = await fetch('/api/hexstrike/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tool: 'evilginx2',
                    target: targetUrl,
                    options: `${vpsMode ? '--vps ' : ''}${localMode ? '--local ' : ''}${cloneMode ? '--clone ' : ''}${customDomain ? `--domain ${customDomain}` : ''}`
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                setLogs(prev => [...prev, `[!] Error: ${data.error}`]);
                setStatus('error');
                setStatusMessage('OPERATION FAILED');
            }
        } catch (error) {
            setLogs(prev => [...prev, `[!] Connection Error: ${error.message}`]);
            setStatus('error');
            setStatusMessage('CONNECTION LOST');
        }
    };

    const handleSmishingBlast = async () => {
        if (!smishNumbers || !smishMsg) return;
        setLogs(prev => [...prev, `[*] 📱 Launching SMS Blast (${smsProvider.toUpperCase()})...`]);

        let apiArgs = '';
        if (smsProvider === 'twilio') {
            apiArgs = `--sms-mode twilio --sms-user "${smsConfig.user}" --sms-key "${smsConfig.key}" --sms-sender "${smsConfig.sender}"`;
        } else if (smsProvider === 'semaphore') {
            apiArgs = `--sms-mode semaphore --sms-key "${smsConfig.key}" --sms-sender "${smsConfig.sender}"`;
        } else {
            apiArgs = '--sms-mode adb';
        }

        try {
            await fetch('/api/hexstrike/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tool: 'evilginx2',
                    target: 'SMISHING_BLAST', // Dummmy target
                    options: `--smish --msg "${smishMsg}" --numbers "${smishNumbers}" ${apiArgs}`
                }),
            });
        } catch (e) {
            setLogs(prev => [...prev, `[!] Smish Error: ${e.message}`]);
        }
    };

    const verifyLure = async () => {
        if (!lureUrl) return;
        setVerifying(true);
        setVerifyResult(null);
        try {
            const res = await fetch('/api/hexstrike/verify-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: lureUrl })
            });
            const data = await res.json();
            setVerifyResult(data);
        } catch (e) {
            setVerifyResult({ status: 'dead', message: 'Verification service unreachable.' });
        } finally {
            setVerifying(false);
        }
    };

    const sendPuppeteerMsg = () => {
        if (!activeVictimSid || !chatInput.trim()) return;

        socket.emit('puppeteer_admin_send', {
            victim_sid: activeVictimSid,
            text: chatInput
        });
        setChatInput('');
    };

    // --- RENDER ---
    return (
        <div className="layout-container cyber-theme" style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

            {/* SIDEBAR */}
            <div className="sidebar" style={{ width: '260px', borderRight: '1px solid #333', display: 'flex', flexDirection: 'column', background: '#050505' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid #333', textAlign: 'center' }}>
                    <h2 className="glitch-text" style={{ fontSize: '1.5rem', margin: 0 }}>MISSION CONTROL</h2>
                    <div className="status-indicator" style={{ marginTop: '10px', fontSize: '0.8rem' }}>
                        {status === 'active' ? '● ONLINE' : '○ STANDBY'} - {credentials.length} CAPTURES
                    </div>
                </div>

                <div className="nav-menu" style={{ flex: 1, padding: '20px 0' }}>
                    <div
                        className={`nav-item ${activeTab === 'web' ? 'active' : ''}`}
                        onClick={() => setActiveTab('web')}
                        style={{ padding: '15px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px', borderLeft: activeTab === 'web' ? '4px solid #00ff9d' : '4px solid transparent', background: activeTab === 'web' ? '#111' : 'transparent' }}
                    >
                        <i className="fas fa-network-wired" style={{ color: activeTab === 'web' ? '#00ff9d' : '#666' }}></i>
                        <span style={{ color: activeTab === 'web' ? '#fff' : '#888', fontWeight: 'bold' }}>WEB_PHISHING</span>
                    </div>

                    <div
                        className={`nav-item ${activeTab === 'smishing' ? 'active' : ''}`}
                        onClick={() => setActiveTab('smishing')}
                        style={{ padding: '15px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px', borderLeft: activeTab === 'smishing' ? '4px solid #00d2ff' : '4px solid transparent', background: activeTab === 'smishing' ? '#111' : 'transparent' }}
                    >
                        <i className="fas fa-sms" style={{ color: activeTab === 'smishing' ? '#00d2ff' : '#666' }}></i>
                        <span style={{ color: activeTab === 'smishing' ? '#fff' : '#888', fontWeight: 'bold' }}>SMISHING_OPS</span>
                    </div>

                    <div
                        className={`nav-item ${activeTab === 'puppeteer' ? 'active' : ''}`}
                        onClick={() => setActiveTab('puppeteer')}
                        style={{ padding: '15px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px', borderLeft: activeTab === 'puppeteer' ? '4px solid #ff00ff' : '4px solid transparent', background: activeTab === 'puppeteer' ? '#111' : 'transparent' }}
                    >
                        <i className="fas fa-theater-masks" style={{ color: activeTab === 'puppeteer' ? '#ff00ff' : '#666' }}></i>
                        <span style={{ color: activeTab === 'puppeteer' ? '#fff' : '#888', fontWeight: 'bold' }}>PUPPETEER_GOD</span>
                    </div>
                </div>

                <div style={{ padding: '20px', borderTop: '1px solid #333' }}>
                    <div style={{ fontSize: '0.7rem', color: '#444' }}>DISSECT-X // v2.0.0-PRO</div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="main-viewport" style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0a0a0a' }}>

                {/* WEB PHISHING VIEW */}
                {activeTab === 'web' && (
                    <div style={{ padding: '30px', height: '100%', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h1 style={{ margin: 0, color: '#00ff9d' }}><i className="fas fa-spider"></i> ACTIVE CAMPAIGN</h1>
                            <button onClick={() => setShowSettings(true)} className="cyber-btn" style={{ fontSize: '0.9rem' }}><i className="fas fa-cog"></i> CONFIG</button>
                        </div>

                        {/* Config Box */}
                        <div className="cyber-card" style={{ padding: '20px' }}>
                            <div className="cyber-input-group" style={{ marginTop: 0 }}>
                                <span className="prompt">root@kali:~$</span>
                                <input
                                    type="text"
                                    className="cyber-input"
                                    placeholder="enter_target_url (e.g. https://bank.com)"
                                    value={targetUrl}
                                    onChange={e => setTargetUrl(e.target.value)}
                                />
                                <button
                                    className="cyber-btn"
                                    disabled={status === 'cloning'}
                                    onClick={handleAutoPhish}
                                >
                                    {status === 'cloning' ? 'INITIALIZING...' : 'EXECUTE'}
                                </button>
                            </div>
                        </div>

                        {/* Lure Box */}
                        {lureUrl && (
                            <div className="lure-box cyber-card" style={{ padding: '20px', borderColor: '#00ff9d', background: 'rgba(0,255,157,0.02)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ color: '#888', fontSize: '0.8rem', marginBottom: '5px' }}>GENERATED ATTACK VECTOR</div>
                                        <a href={lureUrl} target="_blank" rel="noreferrer" style={{ fontSize: '1.2rem', color: '#00ff9d', fontWeight: 'bold' }}>{lureUrl}</a>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button className="cyber-btn" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => navigator.clipboard.writeText(lureUrl)}>COPY</button>
                                        <button className="cyber-btn" style={{ padding: '5px 10px', fontSize: '0.8rem', background: '#4dabf7' }} onClick={verifyLure} disabled={verifying}>{verifying ? 'CHECKING...' : 'VERIFY'}</button>
                                    </div>
                                </div>
                                {verifyResult && (
                                    <div style={{ marginTop: '10px', color: verifyResult.status === 'alive' ? '#00ff9d' : '#ff3333' }}>
                                        <i className={`fas fa-${verifyResult.status === 'alive' ? 'check-circle' : 'exclamation-triangle'}`}></i> {verifyResult.message}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Terminals */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', height: '400px' }}>
                            <div className="cyber-terminal" style={{ overflowY: 'auto' }}>
                                <div style={{ borderBottom: '1px solid #333', paddingBottom: '10px', marginBottom: '10px', color: '#666' }}>SYSTEM_LOGS</div>
                                {logs.map((log, i) => (
                                    <div key={i} className="log-line" style={{ color: log.includes('[!]') ? '#ff3333' : (log.includes('[+]') ? '#00ff9d' : '#ccc') }}>
                                        <span className="timestamp">{new Date().toLocaleTimeString()}</span>{log}
                                    </div>
                                ))}
                                <div ref={logsEndRef} />
                            </div>

                            <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column' }}>
                                <div className="cyber-header" style={{ borderBottom: '1px solid #333' }}>
                                    <h3><i className="fas fa-skull"></i> CREDENTIAL_HARVESTER</h3>
                                    <span className="cyber-badge">{credentials.length}</span>
                                </div>
                                <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                                    {credentials.length === 0 ? (
                                        <div className="empty-state"><i className="fas fa-inbox"></i><p>NO DATA CAPTURED</p></div>
                                    ) : (
                                        credentials.map((cred, i) => (
                                            <div key={i} style={{ background: '#111', padding: '10px', marginBottom: '5px', borderLeft: '3px solid #ffbd2e' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#666' }}>
                                                    <span>{new Date(cred.timestamp).toLocaleTimeString()}</span>
                                                    <span style={{ color: '#00d2ff' }}>SRC: {cred.source}</span>
                                                </div>
                                                {cred.type === 'credential' ? (
                                                    <div>
                                                        <div style={{ color: '#fff' }}><span style={{ color: '#ffbd2e' }}>U:</span> {cred.username}</div>
                                                        <div style={{ color: '#fff' }}><span style={{ color: '#ffbd2e' }}>P:</span> {cred.password}</div>
                                                    </div>
                                                ) : (
                                                    <div style={{ color: '#aaa', fontStyle: 'italic' }}>{cred.data}</div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* SMISHING VIEW */}
                {activeTab === 'smishing' && (
                    <div style={{ padding: '40px', height: '100%', overflowY: 'auto' }}>
                        <h1 style={{ margin: '0 0 30px 0', color: '#00d2ff' }}><i className="fas fa-comment-dots"></i> SMISHING OPERATIONS</h1>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
                            {/* Config */}
                            <div>
                                <div className="cyber-card" style={{ padding: '25px', borderColor: '#00d2ff' }}>
                                    <h3 style={{ marginTop: 0, color: '#00d2ff', borderBottom: '1px solid #333', paddingBottom: '15px' }}>CAMPAIGN SETUP</h3>

                                    {/* PROVIDER SELECTOR */}
                                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                                        {['adb', 'twilio', 'semaphore'].map(p => (
                                            <button
                                                key={p}
                                                className="cyber-btn"
                                                onClick={() => setSmsProvider(p)}
                                                style={{
                                                    flex: 1,
                                                    background: smsProvider === p ? '#00d2ff' : '#111',
                                                    color: smsProvider === p ? '#000' : '#888',
                                                    border: `1px solid ${smsProvider === p ? '#00d2ff' : '#333'}`
                                                }}
                                            >
                                                {p.toUpperCase()}
                                            </button>
                                        ))}
                                    </div>

                                    {/* CONDITIONAL INPUTS */}
                                    {smsProvider === 'twilio' && (
                                        <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #333', background: '#080808' }}>
                                            <label style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>ACCOUNT SID</label>
                                            <input type="text" className="cyber-input" style={{ width: '100%', marginBottom: '10px', borderBottom: '1px solid #333' }}
                                                value={smsConfig.user} onChange={e => setSmsConfig({ ...smsConfig, user: e.target.value })} />

                                            <label style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>AUTH TOKEN</label>
                                            <input type="password" className="cyber-input" style={{ width: '100%', marginBottom: '10px', borderBottom: '1px solid #333' }}
                                                value={smsConfig.key} onChange={e => setSmsConfig({ ...smsConfig, key: e.target.value })} />

                                            <label style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>SENDER ID</label>
                                            <input type="text" className="cyber-input" style={{ width: '100%', borderBottom: '1px solid #333' }}
                                                placeholder="+1555..." value={smsConfig.sender} onChange={e => setSmsConfig({ ...smsConfig, sender: e.target.value })} />
                                        </div>
                                    )}

                                    {smsProvider === 'semaphore' && (
                                        <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #333', background: '#080808' }}>
                                            <label style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>API KEY</label>
                                            <input type="password" className="cyber-input" style={{ width: '100%', marginBottom: '10px', borderBottom: '1px solid #333' }}
                                                value={smsConfig.key} onChange={e => setSmsConfig({ ...smsConfig, key: e.target.value })} />

                                            <label style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>SENDER NAME</label>
                                            <input type="text" className="cyber-input" style={{ width: '100%', borderBottom: '1px solid #333' }}
                                                placeholder="SEMAPHORE" value={smsConfig.sender} onChange={e => setSmsConfig({ ...smsConfig, sender: e.target.value })} />
                                        </div>
                                    )}

                                    <label style={{ display: 'block', color: '#888', margin: '10px 0' }}>TARGET LIST (CSV / Comma Separated)</label>
                                    <textarea
                                        className="cyber-input"
                                        style={{ width: '100%', height: '100px', background: '#000', border: '1px solid #333', padding: '15px' }}
                                        placeholder="+15550001, +15550002..."
                                        value={smishNumbers}
                                        onChange={e => setSmishNumbers(e.target.value)}
                                    />

                                    <label style={{ display: 'block', color: '#888', margin: '20px 0 10px' }}>MESSAGE TEMPLATE</label>
                                    <textarea
                                        className="cyber-input"
                                        style={{ width: '100%', height: '80px', background: '#000', border: '1px solid #333', padding: '15px' }}
                                        value={smishMsg}
                                        onChange={e => setSmishMsg(e.target.value)}
                                    />
                                    <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>Variable: <code>{'{lure}'}</code> will be replaced by active URL.</small>

                                    <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#555' }}>
                                        Characters: {smishMsg.length} | Segments: {Math.ceil(smishMsg.length / 160)}
                                    </div>

                                    <button
                                        className="cyber-btn"
                                        onClick={handleSmishingBlast}
                                        style={{ width: '100%', marginTop: '20px', padding: '15px', background: '#003366', color: '#00d2ff' }}
                                    >
                                        <i className="fas fa-rocket"></i> LAUNCH SMS BLAST ({smsProvider.toUpperCase()})
                                    </button>
                                </div>
                            </div>

                            {/* Preview */}
                            <div>
                                <div style={{ border: '12px solid #222', borderRadius: '30px', background: '#fff', color: '#000', padding: '20px', fontFamily: 'sans-serif', minHeight: '400px', position: 'relative' }}>
                                    <div style={{ textAlign: 'center', color: '#888', fontSize: '0.8rem', marginBottom: '20px' }}>Messages</div>
                                    <div style={{ background: '#e5e5ea', padding: '15px', borderRadius: '15px', fontSize: '0.9rem', maxWidth: '80%' }}>
                                        {smishMsg.replace('{lure}', lureUrl || 'http://bit.ly/secure-login')}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#aaa', marginTop: '5px' }}>Now</div>

                                    <div style={{ position: 'absolute', bottom: '20px', left: '0', right: '0', textAlign: 'center' }}>
                                        <div style={{ width: '40%', height: '5px', background: '#000', margin: '0 auto', borderRadius: '5px' }}></div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '20px', padding: '15px', background: '#111', border: '1px solid #333' }}>
                                    <h4 style={{ margin: '0 0 10px 0', color: '#666' }}>GATEWAY STATUS</h4>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#00ff9d' }}>
                                        <i className="fab fa-android"></i> ADB BRIDGE: <span>ACTIVE</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* PUPPETEER VIEW */}
                {activeTab === 'puppeteer' && (
                    <div style={{ padding: '0px', height: '100%', display: 'flex' }}>
                        {/* Session List */}
                        <div style={{ width: '300px', borderRight: '1px solid #333', background: '#050505', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ padding: '15px', borderBottom: '1px solid #333', color: '#ff00ff' }}>
                                <h3 style={{ margin: 0, fontSize: '1rem' }}><i className="fas fa-users"></i> ACTIVE VICTIMS</h3>
                            </div>
                            <div style={{ flex: 1, overflowY: 'auto' }}>
                                {Object.values(puppeteerSessions).length === 0 ? (
                                    <div style={{ padding: '20px', color: '#666', textAlign: 'center' }}>No users online</div>
                                ) : (
                                    Object.values(puppeteerSessions).map(s => (
                                        <div
                                            key={s.sid}
                                            onClick={() => setActiveVictimSid(s.sid)}
                                            style={{
                                                padding: '15px',
                                                borderBottom: '1px solid #222',
                                                background: activeVictimSid === s.sid ? '#1a1a1a' : 'transparent',
                                                borderLeft: activeVictimSid === s.sid ? '4px solid #ff00ff' : '4px solid transparent',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <div style={{ color: '#fff', fontWeight: 'bold' }}>{s.id.substring(0, 8)}...</div>
                                            <div style={{ fontSize: '0.8rem', color: '#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.url}</div>
                                            <div style={{ marginTop: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '0.7rem', color: '#00ff9d' }}>● ONLINE</span>
                                                <span style={{ fontSize: '0.7rem', color: '#666' }}>{s.log.length} msgs</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Chat Window */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0a0a0a' }}>
                            {!activeVictimSid ? (
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', color: '#444' }}>
                                    <i className="fas fa-comments" style={{ fontSize: '4rem', marginBottom: '20px' }}></i>
                                    <p>SELECT A VICTIM TO START INTERCEPTION</p>
                                </div>
                            ) : (
                                <>
                                    {/* Header */}
                                    <div style={{ padding: '15px', borderBottom: '1px solid #333', background: '#111', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ color: '#ff00ff', fontWeight: 'bold' }}>INTERCEPTING: </span>
                                            <span style={{ color: '#fff' }}>{puppeteerSessions[activeVictimSid]?.id}</span>
                                            {config.siren_enabled && (
                                                <span style={{
                                                    marginLeft: '10px',
                                                    background: '#ff00ff',
                                                    color: '#000',
                                                    padding: '2px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.7rem',
                                                    fontWeight: 'bold',
                                                    animation: 'pulse 2s infinite'
                                                }}>
                                                    <i className="fas fa-robot"></i> SIREN AI ACTIVE
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ color: '#888', fontSize: '0.8rem' }}>{puppeteerSessions[activeVictimSid]?.url}</div>
                                    </div>

                                    {/* Messages */}
                                    <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        {puppeteerSessions[activeVictimSid]?.log.map((msg, i) => (
                                            <div
                                                key={i}
                                                style={{
                                                    alignSelf: msg.from === 'admin' ? 'flex-end' : 'flex-start',
                                                    maxWidth: '70%',
                                                    background: msg.from === 'admin' ? '#333' : '#ff00ff',
                                                    color: msg.from === 'admin' ? '#fff' : '#000',
                                                    padding: '10px 15px',
                                                    borderRadius: '4px'
                                                }}
                                            >
                                                <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                                                <div style={{ fontSize: '0.6rem', opacity: 0.7, marginTop: '5px', textAlign: 'right' }}>
                                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={chatEndRef}></div>
                                    </div>

                                    {/* Input */}
                                    <div style={{ padding: '20px', borderTop: '1px solid #333', background: '#111', display: 'flex', gap: '10px' }}>
                                        <input
                                            type="text"
                                            className="cyber-input"
                                            style={{ border: '1px solid #444', flex: 1, padding: '15px' }}
                                            placeholder="Send message as Support Agent..."
                                            value={chatInput}
                                            onChange={e => setChatInput(e.target.value)}
                                            onKeyPress={e => e.key === 'Enter' && sendPuppeteerMsg()}
                                        />
                                        <button
                                            className="cyber-btn"
                                            style={{ background: '#ff00ff', color: '#fff' }}
                                            onClick={sendPuppeteerMsg}
                                        >
                                            SEND <i className="fas fa-paper-plane"></i>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Same Settings Modal */}
            {showSettings && (
                <div className="modal-overlay">
                    <div className="modal-content cyber-card" style={{ width: '500px', padding: '30px', background: '#0a0a0a' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #333', paddingBottom: '15px' }}>
                            <h2 style={{ margin: 0, color: '#fff' }}>CONFIGURATION</h2>
                            <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>

                        {/* Config Fields */}
                        <div className="form-group" style={{ marginBottom: '15px' }}>
                            <label style={{ color: '#888', display: 'block', marginBottom: '5px' }}>Pinggy Token</label>
                            <input type="text" className="cyber-input" style={{ width: '100%', border: '1px solid #333' }} value={config.pinggy_token} onChange={e => setConfig({ ...config, pinggy_token: e.target.value })} />
                        </div>
                        <div className="form-group" style={{ marginBottom: '15px' }}>
                            <label style={{ color: '#888', display: 'block', marginBottom: '5px' }}>Ngrok Authtoken</label>
                            <input type="password" className="cyber-input" style={{ width: '100%', border: '1px solid #333' }} value={config.ngrok_token} onChange={e => setConfig({ ...config, ngrok_token: e.target.value })} />
                        </div>

                        <hr style={{ borderColor: '#333' }} />


                        {/* Toggles */}
                        <div style={{ margin: '20px 0' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#00ff9d', marginBottom: '10px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={vpsMode} onChange={e => setVpsMode(e.target.checked)} /> ENABLE VPS BIND (Ports 80/443)
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffbd2e', marginBottom: '10px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={localMode} onChange={e => setLocalMode(e.target.checked)} /> ENABLE LOCAL DEV (/etc/hosts)
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#00d2ff', marginBottom: '5px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={cloneMode} onChange={e => setCloneMode(e.target.checked)} /> STRICT_STEALTH (Static Clone)
                            </label>
                            <small style={{ color: '#666', marginLeft: '25px', display: 'block', marginBottom: '15px' }}>High-fidelity cloning via goClone.</small>

                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ff00ff', marginBottom: '5px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={config.siren_enabled || false}
                                    onChange={e => setConfig({ ...config, siren_enabled: e.target.checked })}
                                />
                                ENABLE SIREN AI (Auto-Social Engineering)
                            </label>
                            <small style={{ color: '#666', marginLeft: '25px', display: 'block' }}>Requires OpenAI API Key.</small>
                        </div>

                        <div className="form-group" style={{ marginBottom: '15px' }}>
                            <label style={{ color: '#888', display: 'block', marginBottom: '5px' }}>Custom Domain</label>
                            <input type="text" className="cyber-input" placeholder="e.g. login.secure.com" style={{ width: '100%', border: '1px solid #333' }} value={customDomain} onChange={e => setCustomDomain(e.target.value)} />
                        </div>

                        <div className="form-group" style={{ marginBottom: '15px' }}>
                            <label style={{ color: '#888', display: 'block', marginBottom: '5px' }}>OpenAI API Key (for SIREN)</label>
                            <input
                                type="password"
                                className="cyber-input"
                                placeholder="sk-..."
                                style={{ width: '100%', border: '1px solid #333' }}
                                value={config.openai_key || ''}
                                onChange={e => setConfig({ ...config, openai_key: e.target.value })}
                            />
                        </div>

                        <button className="cyber-btn" style={{ width: '100%', marginTop: '10px' }} onClick={saveSettings}>SAVE SETTINGS</button>
                    </div>
                </div>
            )}

            <style jsx>{`
                .cyber-theme { font-family: 'Courier New', monospace; color: #e0e0e0; }
                .glitch-text { color: #ff3333; text-shadow: 2px 2px 0px #000; letter-spacing: 2px; }
                .cyber-card { background: #0a0a0a; border: 1px solid #333; border-left: 3px solid #ff3333; }
                .cyber-btn { background: #ff3333; color: #000; border: none; font-weight: bold; padding: 10px 20px; cursor: pointer; transition: 0.3s; }
                .cyber-btn:hover { background: #cc0000; color: #fff; box-shadow: 0 0 10px #ff3333; }
                .cyber-btn:disabled { background: #333; color: #666; cursor: not-allowed; box-shadow: none; }
                .cyber-input { background: transparent; border: none; color: #00ff9d; font-family: inherit; padding: 10px; font-size: 1rem; }
                .cyber-input:focus { outline: none; background: rgba(255,255,255,0.05); }
                .cyber-terminal { background: #000; border: 1px solid #333; padding: 15px; font-size: 0.9rem; font-family: monospace; }
                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.85); display: flex; justify-content: center; align-items: center; z-index: 1000; }
                .nav-item:hover { background: #111; }
                
                /* Scrollbar */
                ::-webkit-scrollbar { width: 8px; }
                ::-webkit-scrollbar-track { background: #000; }
                ::-webkit-scrollbar-thumb { background: #333; }
                ::-webkit-scrollbar-thumb:hover { background: #555; }
            `}</style>
        </div>
    );
}

export default Phisher;
