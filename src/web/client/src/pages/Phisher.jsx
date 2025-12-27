import React, { useState, useCallback } from 'react';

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
import SettingsModal from '../components/phisher/SettingsModal';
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
        verifyResult, verifying,
        handleVerify,
        handleSelectTemplate,
        handleCheckReuse,
        handleLaunchZeus,
        handleStopZeus,
        handleAutoPhish,
        handleManualUpload
    } = usePhisher();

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
            <div className="sub-sidebar" style={{ width: '220px', borderRight: '1px solid #222', background: '#080808', padding: '20px 0' }}>
                <div style={{ padding: '0 20px 20px 20px', borderBottom: '1px solid #222', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '0.9rem', color: '#ff3333', letterSpacing: '2px', textAlign: 'center' }}>MISSION<br />CONTROL</h3>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px' }}>
                        <div className="status-pulse" style={{ width: '6px', height: '6px', background: '#00ff9d', borderRadius: '50%' }}></div>
                        <span style={{ fontSize: '0.6rem', color: '#666' }}>ONLINE - {credentials.length} CAPTURES</span>
                    </div>
                </div>

                <div className="sub-nav">
                    {[
                        { id: 'web', label: 'WEB_PHISHING' },
                        { id: 'smishing', label: 'SMISHING_OPS' },
                        { id: 'puppeteer', label: 'PUPPETEER_GOD' },
                        { id: 'valkyrie', label: 'VALKYRIE_VOICE' },
                        { id: 'apex', label: 'APEX_RECOVERY' }
                    ].map(tab => (
                        <div
                            key={tab.id}
                            className={`sub-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '12px 25px',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                color: activeTab === tab.id ? '#fff' : '#444',
                                background: activeTab === tab.id ? 'rgba(255,51,51,0.05)' : 'transparent',
                                borderLeft: `3px solid ${activeTab === tab.id ? '#ff3333' : 'transparent'}`,
                                transition: 'all 0.2s'
                            }}
                        >
                            {tab.label}
                        </div>
                    ))}
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className="phisher-content" style={{ flex: 1, overflowY: 'auto', background: '#050505', padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                    <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#fff', letterSpacing: '1px' }}>ACTIVE CAMPAIGN</h1>
                    <button onClick={() => setShowSettings(true)} className="cyber-btn-red" style={{ padding: '8px 15px', fontSize: '0.8rem' }}>CONFIG</button>
                </div>

                {activeTab === 'web' && (
                    <div className="fade-in">
                        {/* TERMINAL INPUT SECTION */}
                        <div className="terminal-input-bar" style={{ display: 'flex', gap: '10px', marginBottom: '20px', background: '#0d0d0d', padding: '15px', borderRadius: '4px', border: '1px solid #222' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                                <span style={{ color: '#ff3333', fontWeight: 'bold', fontSize: '0.9rem' }}>root@kali:~$</span>
                                <input
                                    className="invisible-input"
                                    style={{ flex: 1, background: 'transparent', border: 'none', color: '#00ff9d', outline: 'none', fontSize: '0.9rem', fontFamily: 'monospace' }}
                                    placeholder="enter_target_url (e.g. https://target-bank.com)"
                                    value={targetUrl}
                                    onChange={e => setTargetUrl(e.target.value)}
                                />
                            </div>
                            <button className="cyber-btn-red" onClick={handleAutoPhish} disabled={status === 'cloning'}>
                                {status === 'cloning' ? 'INITIALIZING...' : 'EXECUTE'}
                            </button>
                            <button className="cyber-btn-gray" onClick={triggerManualUpload}>UPLOAD MANUAL PHISH</button>
                        </div>

                        {/* PDF REPORT BAR */}
                        <div
                            className="report-bar"
                            style={{
                                background: 'linear-gradient(90deg, #001a33 0%, #003366 100%)',
                                padding: '12px',
                                borderRadius: '4px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                border: '1px solid #004080',
                                marginBottom: '25px',
                                color: '#4da6ff',
                                fontSize: '0.75rem',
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

                        <div style={{ height: '400px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px' }}>
                            <div className="cyber-terminal-v2" style={{ display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '8px 15px', background: '#111', borderBottom: '1px solid #222', fontSize: '0.7rem', color: '#666' }}>
                                    [*] LOGS - DISSECTX_CORE_V2.0
                                </div>
                                <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
                                    {logs.map((l, i) => (
                                        <div key={i} style={{ fontSize: '0.8rem', color: l.includes('[+]') ? '#00ff9d' : l.includes('[-]') ? '#ff3333' : '#aaa', marginBottom: '4px' }}>
                                            {l}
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
                            if (url) setLogs(prev => [...prev, `[+] Voice audio generated: ${url}`]);
                        }}
                    />
                )}
                {activeTab === 'apex' && <RecoveryTemplates />}
            </div>

            <SettingsModal
                show={showSettings}
                onClose={() => setShowSettings(false)}
                config={config}
                onSave={updateSettings}
            />

            <style jsx>{`
                .cyber-btn-red { background: #ff3333; color: #fff; border: none; font-family: 'monospace'; font-weight: bold; cursor: pointer; border-radius: 2px; transition: transform 0.1s; }
                .cyber-btn-red:active { transform: scale(0.95); }
                .cyber-btn-gray { background: #333; color: #fff; border: none; font-family: 'monospace'; font-weight: bold; cursor: pointer; padding: 10px 15px; border-radius: 2px; }
                .cyber-btn-gray:hover { background: #444; }
                .cyber-terminal-v2 { background: #000; border: 1px solid #222; border-top: 2px solid #ff3333; }
                
                @keyframes pulse {
                    0% { opacity: 0.4; }
                    50% { opacity: 1; }
                    100% { opacity: 0.4; }
                }
                .status-pulse { animation: pulse 2s infinite; }
            `}</style>
        </div>
    );
}

export default Phisher;
