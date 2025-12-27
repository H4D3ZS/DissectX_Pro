import React, { useState, useEffect } from 'react';

function SettingsModal({ show, onClose, config, onSave }) {
    const [localConfig, setLocalConfig] = useState(config);

    useEffect(() => {
        if (show) setLocalConfig(config);
    }, [show, config]);

    if (!show) return null;

    const handleToggle = (key) => {
        setLocalConfig({ ...localConfig, [key]: !localConfig[key] });
    };

    const handleChange = (key, value) => {
        setLocalConfig({ ...localConfig, [key]: value });
    };

    const handleSave = async () => {
        const success = await onSave(localConfig);
        if (success) onClose();
    };

    const InputGroup = ({ label, value, keyName, type = "text", placeholder = "" }) => (
        <div className="form-group" style={{ marginBottom: '15px' }}>
            <label style={{ color: '#555', fontSize: '0.7rem', display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                value={value || ''}
                style={{
                    width: '100%',
                    background: '#0d0d0d',
                    border: '1px solid #222',
                    padding: '10px',
                    color: '#00ff9d',
                    fontSize: '0.9rem',
                    fontFamily: 'monospace',
                    outline: 'none',
                    borderRadius: '2px'
                }}
                onChange={(e) => handleChange(keyName, e.target.value)}
            />
        </div>
    );

    const ToggleGroup = ({ label, value, keyName, color = "#fff", sublabel = "" }) => (
        <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => handleToggle(keyName)}>
                <div style={{
                    width: '14px',
                    height: '14px',
                    border: `1px solid ${value ? color : '#333'}`,
                    background: value ? color : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                }}>
                    {value && <i className="fas fa-check" style={{ fontSize: '10px', color: '#000' }}></i>}
                </div>
                <span style={{ color: color, fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1px' }}>{label}</span>
            </div>
            {sublabel && <div style={{ color: '#555', fontSize: '0.65rem', marginLeft: '26px', marginTop: '4px' }}>{sublabel}</div>}
        </div>
    );

    return (
        <div className="modal-overlay" style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(3px)'
        }} onClick={onClose}>
            <div className="modal-content" style={{
                width: '480px',
                background: '#050505',
                border: '1px solid #ff3333',
                padding: '0',
                boxShadow: '0 0 30px rgba(255, 51, 51, 0.1)',
                display: 'flex',
                flexDirection: 'column'
            }} onClick={e => e.stopPropagation()}>

                {/* HEADER */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 25px', borderBottom: '1px solid #111' }}>
                    <h2 style={{ margin: 0, color: '#fff', fontSize: '1rem', letterSpacing: '2px' }}>CONFIGURATION</h2>
                    <i className="fas fa-times" onClick={onClose} style={{ color: '#666', cursor: 'pointer', fontSize: '1.2rem' }}></i>
                </div>

                {/* BODY */}
                <div style={{ padding: '25px', maxHeight: '70vh', overflowY: 'auto' }}>
                    <InputGroup label="Pinggy Token" value={localConfig.pinggy_token} keyName="pinggy_token" placeholder="Enter Token..." />
                    <InputGroup label="Ngrok Authtoken" value={localConfig.ngrok_token} keyName="ngrok_token" type="password" />

                    <div style={{ height: '1px', background: '#111', margin: '20px 0' }}></div>

                    <ToggleGroup label="ENABLE VPS BIND (Ports 80/443)" value={localConfig.vps_bind} keyName="vps_bind" />
                    <ToggleGroup label="ENABLE LOCAL DEV (/etc/hosts)" value={localConfig.local_dev} keyName="local_dev" />
                    <ToggleGroup label="STRICT_STEALTH (Static Clone)" value={localConfig.strict_stealth} keyName="strict_stealth" color="#4da6ff" sublabel="High-fidelity cloning via goClone." />
                    <ToggleGroup label="ENABLE GHOST DOM (Evasive Rendering)" value={localConfig.ghost_dom_enabled} keyName="ghost_dom_enabled" color="#ff3333" sublabel="Polymorphic obfuscation to bypass scanners." />
                    <ToggleGroup label="ENABLE TITAN MODE (Brave Bypass)" value={localConfig.titan_mode_enabled} keyName="titan_mode_enabled" color="#ff6600" sublabel="Closed Shadow DOM + Canvas structural evasion." />

                    <div style={{ padding: '10px', background: 'rgba(255,51,51,0.05)', border: '1px solid #331111', borderRadius: '4px', marginTop: '10px' }}>
                        <div style={{ color: '#ff3333', fontSize: '0.65rem', fontWeight: 'bold', marginBottom: '10px', letterSpacing: '2px' }}>PROJECT OVERLORD (ENTERPRISE PhaaS)</div>
                        <ToggleGroup label="BITB: BROWSER-IN-BROWSER" value={localConfig.bitb_enabled} keyName="bitb_enabled" color="#fff" sublabel="Renders a fake browser window inside the page." />
                        <ToggleGroup label="TYCOON: 2FA SESSION HARVEST" value={localConfig.tycoon_enabled} keyName="tycoon_enabled" color="#00ff9d" sublabel="Automated cookie exfiltration for M365/Okta." />
                        <ToggleGroup label="WHISPER: ANTI-ANALYSIS" value={localConfig.whisper_enabled} keyName="whisper_enabled" color="#cc33ff" sublabel="Anti-debugging & AJAX obfuscation." />
                    </div>

                    <div style={{ padding: '10px', background: 'rgba(255,100,0,0.05)', border: '1px solid #332211', borderRadius: '4px', marginTop: '10px' }}>
                        <div style={{ color: '#ff6600', fontSize: '0.65rem', fontWeight: 'bold', marginBottom: '10px', letterSpacing: '2px' }}>PROJECT APEX (COGNITIVE WARFARE)</div>
                        <ToggleGroup label="REALITY FORK (State Divergence)" value={localConfig.apex_reality_fork} keyName="apex_reality_fork" color="#fff" sublabel="Decouple victim UI from auth state." />
                        <ToggleGroup label="TRUST ANCHORS (Identity Chrome)" value={localConfig.apex_trust_anchors} keyName="apex_trust_anchors" color="#00d4ff" sublabel="Inject spoofed trusted UI elements." />
                        <ToggleGroup label="META-SECURITY (Cognitive Modal)" value={localConfig.apex_meta_modal} keyName="apex_meta_modal" color="#ffcc00" sublabel="Convincer modals for 'Safe Action' redirection." />
                        <ToggleGroup label="IDENTITY DRIFT (Latent Attack)" value={localConfig.apex_identity_drift} keyName="apex_identity_drift" color="#ff00ff" sublabel="Delayed actions to bypass anomaly detection." />
                    </div>

                    <ToggleGroup label="ENABLE SIREN AI (Auto-Social Engineering)" value={localConfig.siren_enabled} keyName="siren_enabled" color="#cc33ff" sublabel="Requires OpenAI API Key." />
                    <ToggleGroup label="ENABLE MEDUSA CLOAKING (Anti-Bot)" value={localConfig.medusa_enabled} keyName="medusa_enabled" color="#00ff9d" sublabel="Generates 'Safe Links' to filter bots." />

                    <InputGroup label="Custom Domain" value={localConfig.custom_domain} keyName="custom_domain" placeholder="e.g. login.secure.com" />
                    <InputGroup label="OpenAI API Key (for SIREN)" value={localConfig.openai_api_key} keyName="openai_api_key" type="password" />
                    <InputGroup label="SOCKS5 Proxy (for Cerberus)" value={localConfig.socks5_proxy} keyName="socks5_proxy" placeholder="socks5://127.0.0.1:9050" />

                    {/* HYDRA CARD */}
                    <div style={{ background: '#0a0a0a', border: '1px solid #222', padding: '15px', borderRadius: '4px', marginTop: '10px' }}>
                        <ToggleGroup label="ENABLE HYDRA (Domain Auto-Rotation)" value={localConfig.hydra_enabled} keyName="hydra_enabled" color="#ffcc00" />
                        <div style={{ fontSize: '0.65rem', color: '#555', marginLeft: '26px' }}>
                            Automatically rotate domains if banned.
                        </div>
                        <div style={{ fontSize: '0.65rem', marginLeft: '26px', marginTop: '10px' }}>
                            <span style={{ color: '#fff' }}>STATUS: </span>
                            <span style={{ color: '#00ff9d', fontWeight: 'bold' }}>HEALTHY (Google Safe Browsing: OK)</span>
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div style={{ padding: '20px 25px', background: '#0a0a0a', borderTop: '1px solid #111' }}>
                    <button className="cyber-btn-red" onClick={handleSave} style={{ width: '100%', padding: '12px', fontSize: '0.8rem', letterSpacing: '1px' }}>
                        SAVE SETTINGS
                    </button>
                </div>
            </div>
        </div>
    );
}

export default SettingsModal;
