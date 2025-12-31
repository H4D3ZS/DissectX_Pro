import React, { useState, useCallback } from 'react';
import { useLogs } from '../context/LogContext';

// Hooks
import { usePhisher } from '../hooks/usePhisher';
import { useConfig } from '../hooks/useConfig';
import { useValkyrie } from '../hooks/useValkyrie';
import { useSmishing } from '../hooks/useSmishing';

// Components
import TemplateGallery from '../components/phisher/TemplateGallery';
import LureDashboard from '../components/phisher/LureDashboard';
import HarvesterDashboard from '../components/phisher/HarvesterDashboard';
import SmishingOps from '../components/phisher/SmishingOps';
import PuppeteerGod from '../components/phisher/PuppeteerGod';
import ValkyrieVoice from '../components/phisher/ValkyrieVoice';
import ControlPanel from '../components/phisher/ControlPanel';
import RecoveryTemplates from '../components/phisher/RecoveryTemplates';

function Phisher() {
    const {
        targetUrl, setTargetUrl,
        status, statusMessage,
        logs, logsEndRef,
        credentials,
        lureUrl,
        templates, loadingTemplates,
        cerberusResults,
        zeusAttacks,
        ragnarokExtractions,
        verifyResult, verifying,
        handleVerify,
        handleSelectTemplate,
        handleCheckReuse,
        handleLaunchZeus,
        handleStopZeus,
        handleAutoPhish,
        handleManualUpload
    } = usePhisher();

    const { addLog } = useLogs();

    const { config, updateSettings } = useConfig();
    const [showSettings, setShowSettings] = useState(false);
    const [activeTab, setActiveTab] = useState('web');

    // Production Domain Hooks
    const { voices, templates: vishingTemplates, generateSpeech, loading: vishingLoading } = useValkyrie();
    const { broadcastSms, loading: smishingLoading } = useSmishing();

    // Mission Control State
    const [smishingMsg, setSmishingMsg] = useState('Security Alert: {lure}');
    const [smishingNumbers, setSmishingNumbers] = useState('');
    const [smishingProvider, setSmishingProvider] = useState('adb');

    const [vhishingText, setVhishingText] = useState('');
    const [selectedVoice, setSelectedVoice] = useState('');
    const [selectedVoiceTemplate, setSelectedVoiceTemplate] = useState('');

    const triggerManualUpload = useCallback(() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.html';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) handleManualUpload(file);
        };
        input.click();
    }, [handleManualUpload]);

    return (
        <div className="phisher-page" style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
            {/* SUB-SIDEBAR: MISSION CONTROL */}
            <div className="sub-sidebar" style={{ width: '220px', borderRight: '1px solid #222', background: '#080808', padding: '15px 0' }}>
                <div style={{ padding: '0 15px 15px 15px', borderBottom: '1px solid #222', marginBottom: '15px' }}>
                    <h3 style={{ fontSize: '0.9rem', color: '#ff3333', letterSpacing: '2px', textAlign: 'center', fontWeight: 'bold' }}>MISSION<br />CONTROL</h3>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px' }}>
                        <div className="status-pulse" style={{ width: '6px', height: '6px', background: '#00ff9d', borderRadius: '50%' }}></div>
                        <span style={{ fontSize: '0.65rem', color: '#888', fontWeight: '600' }}>ONLINE - {credentials.length} CAPTURES</span>
                    </div>
                </div>

                <div className="sub-nav">
                    {[
                        { id: 'web', label: 'WEB_PHISHING' },
                        { id: 'smishing', label: 'SMISHING_OPS' },
                        { id: 'puppeteer', label: 'PUPPETEER_GOD' },
                        { id: 'valkyrie', label: 'VALKYRIE_VOICE' },
                        { id: 'apex', label: 'APEX_RECOVERY' },
                        { id: 'ragnarok', label: 'RAGNAROK_OPS' }
                    ].map(tab => (
                        <div
                            key={tab.id}
                            className={`sub-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '12px 20px',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                color: activeTab === tab.id ? '#fff' : '#555',
                                background: activeTab === tab.id ? 'rgba(255,51,51,0.08)' : 'transparent',
                                borderLeft: `3px solid ${activeTab === tab.id ? '#ff3333' : 'transparent'}`,
                                transition: 'all 0.1s',
                                fontWeight: activeTab === tab.id ? '700' : '500'
                            }}
                        >
                            {tab.label}
                        </div>
                    ))}
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className="phisher-content" style={{ flex: 1, overflowY: 'auto', background: '#050505', padding: '30px 40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '1px solid #1a1a1a', paddingBottom: '15px' }}>
                    <h1 style={{ margin: 0, fontSize: '2rem', color: '#fff', letterSpacing: '2px', fontWeight: '900' }}>ACTIVE MISSION CONTROL</h1>
                    <button onClick={() => setShowSettings(true)} className="cyber-btn-red" style={{ padding: '8px 20px', fontSize: '0.9rem', fontWeight: 'bold' }}>TACTICAL CONFIG</button>
                </div>

                {activeTab === 'web' && (
                    <div className="fade-in">
                        {/* TERMINAL INPUT SECTION */}
                        <div className="terminal-input-bar" style={{ display: 'flex', gap: '12px', marginBottom: '18px', background: '#0d0d0d', padding: '12px 18px', borderRadius: '4px', border: '1px solid #222' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                <span style={{ color: '#ff3333', fontWeight: 'bold', fontSize: '1rem' }}>administrator@dissectx:~$</span>
                                <input
                                    className="invisible-input"
                                    style={{ flex: 1, background: 'transparent', border: 'none', color: '#00ff9d', outline: 'none', fontSize: '1rem', fontFamily: 'monospace' }}
                                    placeholder="enter_target_url (e.g. https://target-bank.com)"
                                    value={targetUrl}
                                    onChange={e => setTargetUrl(e.target.value)}
                                />
                            </div>
                            <button className="cyber-btn-red" onClick={handleAutoPhish} disabled={status === 'cloning'} style={{ padding: '0 18px', fontSize: '0.85rem' }}>
                                {status === 'cloning' ? 'INITIALIZING...' : 'EXECUTE'}
                            </button>
                            <button className="cyber-btn-gray" onClick={triggerManualUpload} style={{ padding: '8px 15px', fontSize: '0.8rem' }}>UPLOAD MANUAL PHISH</button>
                        </div>

                        {/* PDF REPORT BAR */}
                        <div
                            className="report-bar"
                            style={{
                                background: 'linear-gradient(90deg, #001a33 0%, #003366 100%)',
                                padding: '8px',
                                borderRadius: '4px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                border: '1px solid #004080',
                                marginBottom: '18px',
                                color: '#4da6ff',
                                fontSize: '0.7rem',
                                fontWeight: 'bold'
                            }}
                            onClick={() => window.open('/api/reports/export', '_blank')}
                        >
                            GENERATE ENTERPRISE REPORT (PDF)
                        </div>

                        {/* SHOWING LURE DASHBOARD EVEN IF EMPTY - Handled by modified LureDashboard */}
                        <LureDashboard
                            lureUrl={lureUrl}
                            config={config}
                            status={status}
                            credentialsCount={credentials.length}
                            verifyResult={verifyResult}
                            verifying={verifying}
                            onVerify={handleVerify}
                        />

                        <TemplateGallery
                            templates={templates}
                            loadingTemplates={loadingTemplates}
                            onSelectTemplate={handleSelectTemplate}
                        />

                        <div style={{ minHeight: '700px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginTop: '40px' }}>
                            <div className="cyber-terminal-v2" style={{ display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '8px 15px', background: '#111', borderBottom: '1px solid #222', fontSize: '0.7rem', color: '#666' }}>
                                    [*] LOGS - DISSECTX_CORE_V2.0
                                </div>
                                <div style={{ flex: 1, overflowY: 'auto', padding: '20px', background: '#050505' }}>
                                    {logs.map((l, i) => (
                                        <div key={i} style={{ fontSize: '0.9rem', lineHeight: '1.6', color: l.level === 'SUCCESS' ? '#00ff9d' : l.level === 'ERROR' ? '#ff3333' : '#aaa', marginBottom: '6px', borderBottom: '1px solid #111', paddingBottom: '4px' }}>
                                            <span style={{ color: '#444', marginRight: '8px', fontSize: '0.75rem' }}>[{l.timestamp}]</span>
                                            {l.message}
                                        </div>
                                    ))}
                                    <div ref={logsEndRef} />
                                </div>
                            </div>
                            <HarvesterDashboard
                                credentials={credentials}
                                cerberusResults={cerberusResults}
                                onCheckReuse={handleCheckReuse}
                                zeusAttacks={zeusAttacks}
                                onLaunchZeus={handleLaunchZeus}
                                onStopZeus={handleStopZeus}
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'smishing' && (
                    <SmishingOps
                        lureUrl={lureUrl}
                        message={smishingMsg}
                        setMessage={setSmishingMsg}
                        numbers={smishingNumbers}
                        setNumbers={setSmishingNumbers}
                        provider={smishingProvider}
                        setProvider={setSmishingProvider}
                        onLaunch={() => broadcastSms(smishingProvider, smishingNumbers, smishingMsg)}
                    />
                )}
                {activeTab === 'puppeteer' && <PuppeteerGod sessions={{}} activeSid={null} />}
                {activeTab === 'valkyrie' && (
                    <ValkyrieVoice
                        voices={voices}
                        templates={vishingTemplates}
                        text={vhishingText}
                        setText={setVhishingText}
                        selectedVoice={selectedVoice}
                        setSelectedVoice={setSelectedVoice}
                        selectedTemplate={selectedVoiceTemplate}
                        onTemplateSelect={(t) => {
                            setSelectedVoiceTemplate(t);
                            if (vishingTemplates[t]) setVhishingText(vishingTemplates[t].text);
                        }}
                        onGenerate={async () => {
                            const url = await generateSpeech(vhishingText, selectedVoice);
                            if (url) addLog(`[+] Voice audio generated: ${url}`, 'SUCCESS');
                        }}
                    />
                )}
                {activeTab === 'apex' && <RecoveryTemplates />}
                {activeTab === 'ragnarok' && (
                    <div className="fade-in">
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px' }}>
                            <div>
                                <h2 style={{ color: '#00ff9d', fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid #1a1a1a', paddingBottom: '10px' }}>
                                    <i className="fas fa-bolt"></i> AUTONOMOUS_EXTRACTIONS
                                </h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {ragnarokExtractions && ragnarokExtractions.length > 0 ? (
                                        ragnarokExtractions.map((ex, i) => (
                                            <div key={i} className="cyber-card" style={{
                                                padding: '15px',
                                                borderColor: ex.type === 'EXPLOITATION_RESULT' ? '#ff6600' : (ex.type === 'MOBILE_INTERCEPT' ? '#ff3333' : '#00ff9d'),
                                                background: ex.type === 'EXPLOITATION_RESULT' ? 'rgba(255,102,0,0.05)' : 'rgba(255,255,255,0.02)'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                                    <span style={{ fontSize: '0.7rem', color: '#666' }}>{new Date(ex.ts).toLocaleString()}</span>
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: ex.type === 'EXPLOITATION_RESULT' ? '#ff6600' : (ex.type === 'MOBILE_INTERCEPT' ? '#ff3333' : '#00ff9d') }}>
                                                        {ex.type || 'BROWSER_SIPHON'}
                                                    </span>
                                                </div>
                                                <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                                    {ex.type === 'EXPLOITATION_RESULT' ? (
                                                        <div>
                                                            <div style={{ color: '#ff6600', fontWeight: 'bold' }}>[EXPLOIT_SUCCESS] {ex.exploit}</div>
                                                            <div style={{ color: '#fff', marginTop: '5px' }}>TARGET: {ex.target}</div>
                                                            <div style={{ color: '#888', marginTop: '5px', fontSize: '0.75rem' }}>Details: {JSON.stringify(ex.details)}</div>
                                                        </div>
                                                    ) : ex.type === 'MOBILE_INTERCEPT' ? (
                                                        <div>
                                                            <div style={{ color: '#ff3333' }}>[APP_INTERCEPT] {ex.data?.app || 'Unknown App'}</div>
                                                            <div style={{ color: '#aaa', marginTop: '5px' }}>{ex.data?.log || 'Empty Log'}</div>
                                                        </div>
                                                    ) : (
                                                        Object.entries(ex).map(([k, v]) => k !== 'ts' && k !== 'debugging_exposed' && (
                                                            <div key={k} style={{ marginBottom: '4px' }}>
                                                                <span style={{ color: '#00ff9d' }}>{k.toUpperCase()}:</span> <span style={{ color: '#fff' }}>{typeof v === 'object' ? JSON.stringify(v) : v}</span>
                                                            </div>
                                                        ))
                                                    )}
                                                    {ex.debugging_exposed && (
                                                        <div style={{ marginTop: '10px', padding: '8px', background: 'rgba(255,102,0,0.1)', border: '1px solid #ff6600', color: '#ff6600', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                            <i className="fas fa-exclamation-triangle"></i> WIRELESS_DEBUGGING_EXPOSED (ADB:5555)
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div style={{ padding: '40px', textAlign: 'center', color: '#444', border: '1px dashed #222' }}>
                                            WAITING FOR AUTONOMOUS INGRESS...
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <h2 style={{ color: '#ff3333', fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid #1a1a1a', paddingBottom: '10px' }}>
                                    <i className="fas fa-mobile-alt"></i> ANDROID_INTERCEPT_STATUS
                                </h2>
                                <div className="cyber-card" style={{ padding: '20px', background: 'rgba(255,51,51,0.05)', borderColor: '#ff3333' }}>
                                    <div style={{ marginBottom: '15px' }}>
                                        <div style={{ color: '#ff3333', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '5px' }}>AGENT_RECON_STATUS</div>
                                        <div style={{ fontSize: '1.5rem', color: '#fff', fontWeight: '900' }}>STANDBY</div>
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#aaa', lineHeight: '1.6' }}>
                                        Ragnarok Mobile is waiting for Android triggers. When a victim opens a lure on Android, the "Security Reconciliation" agent will be delivered automatically.
                                    </div>
                                    <div style={{ marginTop: '20px', borderTop: '1px solid #333', paddingTop: '15px' }}>
                                        <div style={{ color: '#ff3333', fontSize: '0.7rem', fontWeight: 'bold', marginBottom: '10px' }}>ACTIVE_LISTENERS</div>
                                        {['Accessibility_Svc', 'Notification_Sync', 'Package_Overlay'].map(svc => (
                                            <div key={svc} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff3333' }}></div>
                                                <span style={{ fontSize: '0.75rem', color: '#fff' }}>{svc}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* TACTICAL CONFIG PANEL */}
            <ControlPanel
                show={showSettings}
                onClose={() => setShowSettings(false)}
                config={config}
                onSave={updateSettings}
            />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                .phisher-page {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    background: #0a0a0a;
                }

                .cyber-btn-red { 
                    background: #ff3333; 
                    color: #fff; 
                    border: none; 
                    font-family: 'Inter', sans-serif; 
                    font-weight: 600; 
                    cursor: pointer; 
                    border-radius: 4px; 
                    transition: all 0.2s; 
                }
                .cyber-btn-red:hover { background: #ff4d4d; transform: translateY(-1px); }
                .cyber-btn-red:active { transform: translateY(0); }
                
                .cyber-btn-gray { 
                    background: #1a1a1a; 
                    color: #999; 
                    border: 1px solid #333; 
                    font-family: 'Inter', sans-serif; 
                    font-weight: 500; 
                    cursor: pointer; 
                    padding: 10px 15px; 
                    border-radius: 4px; 
                    transition: all 0.2s;
                }
                .cyber-btn-gray:hover { background: #222; color: #fff; border-color: #444; }

                .cyber-terminal-v2 { 
                    background: #0d0d0d; 
                    border: 1px solid #222; 
                    border-top: 2px solid #ff3333; 
                    border-radius: 4px;
                }
                
                .sub-nav-item:hover {
                    color: #fff !important;
                    background: rgba(255,51,51,0.03) !important;
                }

                @keyframes pulse {
                    0% { opacity: 0.4; }
                    50% { opacity: 1; }
                    100% { opacity: 0.4; }
                }
                .status-pulse { animation: pulse 2s infinite; }

                /* Custom scrollbar for better visibility */
                ::-webkit-scrollbar { width: 6px; }
                ::-webkit-scrollbar-track { background: transparent; }
                ::-webkit-scrollbar-thumb { background: #222; border-radius: 3px; }
                ::-webkit-scrollbar-thumb:hover { background: #333; }
            `}</style>
        </div>
    );
}

export default Phisher;
