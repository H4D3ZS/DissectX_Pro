import React, { useState, useEffect } from 'react';

/**
 * ControlPanel: A professional, right-side configuration drawer for PhaaS operations.
 * Features enhanced contrast, modern typography, and grouped tactical settings.
 */
function ControlPanel({ show, onClose, config, onSave }) {
    const [localConfig, setLocalConfig] = useState(config);
    const [activeSection, setActiveSection] = useState('infrastructure');

    useEffect(() => {
        setLocalConfig(config);
    }, [config]);

    const handleToggle = (key) => {
        setLocalConfig(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleChange = (key, value) => {
        setLocalConfig(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        await onSave(localConfig);
    };

    if (!show) return null;

    const SectionHeader = ({ id, label, icon }) => (
        <div
            onClick={() => setActiveSection(id)}
            style={{
                flex: 1,
                padding: '12px 8px',
                background: activeSection === id ? '#1a1a1a' : 'transparent',
                borderBottom: `2px solid ${activeSection === id ? '#ff3333' : 'transparent'}`,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.1s',
                color: activeSection === id ? '#fff' : '#888',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                letterSpacing: '1px'
            }}
        >
            <i className={`fas ${icon}`} style={{ fontSize: '1rem' }}></i>
            <span>{label}</span>
        </div>
    );

    const InputField = ({ label, value, keyName, type = "text", placeholder = "" }) => (
        <div style={{ marginBottom: '16px' }}>
            <label style={{ color: '#888', fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                value={value || ''}
                style={{
                    width: '100%',
                    background: '#0d0d0d',
                    border: '1px solid #222',
                    padding: '10px 14px',
                    color: '#00ff9d',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif',
                    outline: 'none',
                    borderRadius: '4px',
                    transition: 'border-color 0.2s'
                }}
                onChange={(e) => handleChange(keyName, e.target.value)}
                onFocus={(e) => e.target.style.borderColor = '#444'}
                onBlur={(e) => e.target.style.borderColor = '#222'}
            />
        </div>
    );

    const TacticalToggle = ({ label, value, keyName, color = "#ff3333", description = "" }) => (
        <div
            onClick={() => handleToggle(keyName)}
            style={{
                padding: '12px',
                background: value ? 'rgba(255,255,255,0.03)' : 'transparent',
                border: `1px solid ${value ? '#333' : 'transparent'}`,
                borderRadius: '6px',
                marginBottom: '8px',
                cursor: 'pointer',
                transition: 'all 0.1s'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: value ? '#fff' : '#aaa', fontSize: '14px', fontWeight: '600' }}>{label}</span>
                <div style={{
                    width: '42px',
                    height: '22px',
                    borderRadius: '11px',
                    background: value ? color : '#333',
                    position: 'relative',
                    transition: 'background 0.3s'
                }}>
                    <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: '#fff',
                        position: 'absolute',
                        top: '3px',
                        left: value ? '23px' : '3px',
                        transition: 'left 0.2s'
                    }}></div>
                </div>
            </div>
            {description && <div style={{ color: '#666', fontSize: '12px', marginTop: '6px', lineHeight: '1.5' }}>{description}</div>}
        </div>
    );

    return (
        <div style={{
            width: '420px',
            background: '#121212',
            borderLeft: '1px solid #222',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            boxShadow: '-15px 0 40px rgba(0,0,0,0.7)',
            zIndex: 100
        }}>
            {/* PANEL HEADER */}
            <div style={{ padding: '18px 25px', background: '#0a0a0a', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, color: '#fff', fontSize: '1rem', letterSpacing: '1.5px', fontWeight: 'bold' }}>TACTICAL CONFIG</h3>
                <i className="fas fa-chevron-right" onClick={onClose} style={{ color: '#444', cursor: 'pointer', fontSize: '1rem' }}></i>
            </div>

            {/* TAB NAVIGATION */}
            <div style={{ display: 'flex', background: '#0d0d0d', borderBottom: '1px solid #222' }}>
                <SectionHeader id="infrastructure" label="INFRA" icon="fa-server" />
                <SectionHeader id="evasion" label="EVASION" icon="fa-user-ninja" />
                <SectionHeader id="apex" label="APEX" icon="fa-skull" />
                <SectionHeader id="ragnarok" label="RAGNAROK" icon="fa-bolt" />
            </div>

            {/* DEBUG KILL-SWITCH (Prominent) */}
            <div style={{ padding: '15px 25px', background: 'rgba(255, 187, 46, 0.05)', borderBottom: '1px solid #222' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <TacticalToggle
                        label="⚡ DEBUG_MODE"
                        value={localConfig.performance_debug_mode}
                        keyName="performance_debug_mode"
                        color="#ffbd2e"
                        description="Bypass security."
                    />
                    <TacticalToggle
                        label="🚀 APEX_TURBO"
                        value={localConfig.apex_turbo_enabled}
                        keyName="apex_turbo_enabled"
                        color="#00ff9d"
                        description="Flash Instant Mode."
                    />
                </div>
            </div>

            {/* PANEL BODY */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 25px' }} className="custom-scrollbar">
                {activeSection === 'infrastructure' && (
                    <div className="fade-in">
                        <TacticalToggle label="VPS BIND (80/443)" value={localConfig.vps_bind} keyName="vps_bind" />
                        <TacticalToggle label="LOCAL DEV MODE" value={localConfig.local_dev} keyName="local_dev" />
                        <TacticalToggle label="TUNNELING (TUNNELTO)" value={localConfig.tunnel_enabled} keyName="tunnel_enabled" color="#🌪️ff3333" description="Automatic public URL generation via TunnelTo." />
                        <div style={{ margin: '20px 0', height: '1px', background: '#222' }}></div>
                        <InputField label="CUSTOM DOMAIN" value={localConfig.custom_domain} keyName="custom_domain" placeholder="e.g. secure.login.com" />
                        <InputField label="SOCKS5 PROXY" value={localConfig.socks5_proxy} keyName="socks5_proxy" placeholder="socks5://127.0.0.1:9050" />

                        <div style={{ background: '#0d0d0d', padding: '15px', borderRadius: '4px', border: '1px solid #222', marginTop: '10px' }}>
                            <TacticalToggle label="HYDRA ROTATION" value={localConfig.hydra_enabled} keyName="hydra_enabled" color="#ffcc00" />
                            <div style={{ fontSize: '10px', color: '#444', marginTop: '8px' }}>
                                <span style={{ color: '#00ff9d' }}>[HEALTH]</span> Domains active & undetected.
                            </div>
                        </div>
                    </div>
                )}

                {activeSection === 'evasion' && (
                    <div className="fade-in">
                        <TacticalToggle label="STRICT_STEALTH" value={localConfig.strict_stealth} keyName="strict_stealth" color="#4da6ff" description="High-fidelity cloning via goClone." />
                        <TacticalToggle label="GHOST DOM" value={localConfig.ghost_dom_enabled} keyName="ghost_dom_enabled" color="#ff3333" description="Polymorphic DOM obfuscation." />
                        <TacticalToggle label="TITAN MODE" value={localConfig.titan_mode_enabled} keyName="titan_mode_enabled" color="#ff6600" description="Closed Shadow DOM + Canvas structural evasion." />
                        <div style={{ margin: '20px 0', height: '1px', background: '#222' }}></div>
                        <TacticalToggle label="MEDUSA CLOAKING" value={localConfig.medusa_enabled} keyName="medusa_enabled" color="#00ff9d" description="Advanced anti-bot & scanner filtering." />
                        <TacticalToggle label="SIREN AI" value={localConfig.siren_enabled} keyName="siren_enabled" color="#cc33ff" description="LLM-driven social engineering automation." />
                        <InputField label="OPENAI API KEY" value={localConfig.openai_api_key} keyName="openai_api_key" type="password" />
                    </div>
                )}

                {activeSection === 'apex' && (
                    <div className="fade-in">
                        <div style={{ marginBottom: '15px', padding: '12px', background: 'rgba(0,212,255,0.05)', border: '1px solid #004080', borderRadius: '6px' }}>
                            <div style={{ fontSize: '10px', color: '#00d4ff', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '10px' }}>PROJECT OVERLORD</div>
                            <TacticalToggle label="BITB SPOOFING" value={localConfig.bitb_enabled} keyName="bitb_enabled" color="#00d4ff" />
                            <TacticalToggle label="TYCOON HARVEST" value={localConfig.tycoon_enabled} keyName="tycoon_enabled" color="#00ff9d" />
                            <TacticalToggle label="WHISPER OBFUSCATE" value={localConfig.whisper_enabled} keyName="whisper_enabled" color="#cc33ff" />
                        </div>

                        <div style={{ padding: '12px', background: 'rgba(255,102,0,0.05)', border: '1px solid #803300', borderRadius: '6px' }}>
                            <div style={{ fontSize: '10px', color: '#ff6600', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '10px' }}>PROJECT APEX</div>
                            <TacticalToggle label="REALITY FORK" value={localConfig.apex_reality_fork} keyName="apex_reality_fork" />
                            <TacticalToggle label="TRUST ANCHORS" value={localConfig.apex_trust_anchors} keyName="apex_trust_anchors" color="#ffcc00" />
                            <TacticalToggle label="IDENTITY DRIFT" value={localConfig.apex_identity_drift} keyName="apex_identity_drift" color="#ff00ff" />
                        </div>
                    </div>
                )}

                {activeSection === 'ragnarok' && (
                    <div className="fade-in">
                        <div style={{ marginBottom: '15px', padding: '15px', background: 'rgba(0,255,157,0.05)', border: '1px solid #004d2f', borderRadius: '6px' }}>
                            <div style={{ fontSize: '10px', color: '#00ff9d', fontWeight: 'bold', letterSpacing: '2px', marginBottom: '12px' }}>AUTONOMOUS EXTRACTION</div>
                            <TacticalToggle label="RAGNAROK SIPHON" value={localConfig.ragnarok_enabled} keyName="ragnarok_enabled" color="#00ff9d" description="Zero-click session & credential harvesting." />
                            <TacticalToggle label="POLYMorphic JS" value={localConfig.ragnarok_polymorphic} keyName="ragnarok_polymorphic" color="#00ff9d" description="Self-modifying siphon payloads." />
                        </div>

                        <div style={{ padding: '15px', background: 'rgba(255,51,51,0.05)', border: '1px solid #4d0000', borderRadius: '6px' }}>
                            <div style={{ fontSize: '10px', color: '#ff3333', fontWeight: 'bold', letterSpacing: '2px', marginBottom: '12px' }}>MOBILE INTERCEPT (ANDROID)</div>
                            <TacticalToggle label="INTERCEPT LURE" value={localConfig.ragnarok_android_intercept} keyName="ragnarok_android_intercept" color="#ff3333" description="Trigger mobile-agent delivery for Android." />
                            <TacticalToggle label="AUTO_HIJACK ADB" value={localConfig.ragnarok_auto_hijack} keyName="ragnarok_auto_hijack" color="#ff6600" description="Automated Wireless Debugging exploitation." />

                            <div style={{ marginTop: '15px' }}>
                                <label style={{ color: '#888', fontSize: '11px', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>ACTIVE_0DAY_PAYLOAD</label>
                                <select
                                    className="cyber-input"
                                    value={localConfig.ragnarok_0day_id || 'accessibility-svc-auto-grant'}
                                    onChange={(e) => handleChange('ragnarok_0day_id', e.target.value)}
                                    style={{ width: '100%', background: '#000', padding: '8px', border: '1px solid #333', color: '#fff', fontSize: '12px' }}
                                >
                                    <option value="v8-chrome-escape-2025">V8_CHROME_SANDBOX_ESCAPE</option>
                                    <option value="trustzone-key-intercept">TRUSTZONE_SECURE_ENCLAVE</option>
                                    <option value="accessibility-svc-auto-grant">ACCESSIBILITY_AUTO_GRANT</option>
                                </select>
                            </div>

                            <TacticalToggle label="APP LOG HARVEST" value={localConfig.ragnarok_mobile_logs} keyName="ragnarok_mobile_logs" color="#cc33ff" description="Siphon real-time mobile application logs." />
                            <TacticalToggle label="CREDENTIAL OVERLAY" value={localConfig.ragnarok_mobile_overlay} keyName="ragnarok_mobile_overlay" color="#ffcc00" description="Inject overlays into target mobile apps." />
                        </div>
                    </div>
                )}
            </div>

            {/* PANEL FOOTER */}
            <div style={{ padding: '20px', background: '#0a0a0a', borderTop: '1px solid #222' }}>
                <button
                    className="cyber-btn-red"
                    onClick={handleSave}
                    style={{
                        width: '100%',
                        padding: '12px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        letterSpacing: '1px',
                        cursor: 'pointer',
                        border: 'none',
                        background: '#ff3333',
                        color: '#fff',
                        borderRadius: '4px'
                    }}
                >
                    APPLY CHANGES
                </button>
            </div>

            <style>{`
                .fade-in { animation: fadeIn 0.3s ease-in-out; }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; borderRadius: 2px; }
            `}</style>
        </div>
    );
}

export default ControlPanel;
