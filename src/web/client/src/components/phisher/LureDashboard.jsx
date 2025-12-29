import React from 'react';

const CapabilityBadge = ({ active, label, color }) => (
    <div style={{
        fontSize: '12px',
        padding: '3px 10px',
        borderRadius: '12px',
        background: active ? `${color}22` : '#111',
        color: active ? color : '#333',
        border: `1px solid ${active ? color : '#222'}`,
        fontWeight: 'bold',
        opacity: active ? 1 : 0.5,
        transition: 'all 0.3s'
    }}>
        {label}
    </div>
);

function LureDashboard({ lureUrl, config, status, credentialsCount, verifyResult, verifying, onVerify }) {
    // Show placeholder if no lure but status is cloning or active (waiting for URL)
    const isActiveMission = status !== 'idle' && status !== 'error';
    const isInitializing = status === 'cloning';

    if (!isActiveMission) return null;

    const displayUrl = lureUrl ? (config?.medusa_enabled
        ? `${window.location.origin}/lure/${btoa(lureUrl).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
        : lureUrl) : 'GENERATING_TUNNEL_ENDPOINT...';

    const handleCopy = () => {
        if (lureUrl) navigator.clipboard.writeText(displayUrl);
    };

    return (
        <div className="lure-box cyber-card" style={{ padding: '0', borderColor: isInitializing ? '#666' : (config.medusa_enabled ? '#00ff00' : '#00ff9d'), background: '#050505', overflow: 'hidden', marginBottom: '25px', opacity: isInitializing ? 0.7 : 1 }}>
            <div style={{ background: isInitializing ? '#111' : (config.medusa_enabled ? 'rgba(0,255,0,0.1)' : 'rgba(0,255,157,0.1)'), padding: '10px 18px', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: isInitializing ? '#666' : (config.medusa_enabled ? '#00ff00' : '#00ff9d'), letterSpacing: '1.2px' }}>
                    <i className="fas fa-satellite-dish"></i> ACTIVE LURE DASHBOARD
                </span>
                <div className={isInitializing ? "" : "status-pulse"} style={{ width: '8px', height: '8px', borderRadius: '50%', background: isInitializing ? '#444' : '#00ff9d', boxShadow: isInitializing ? 'none' : '0 0 10px #00ff9d' }}></div>
            </div>

            <div style={{ display: 'flex', padding: '25px', gap: '25px', flexWrap: 'wrap' }}>
                <div style={{ width: '130px', height: '130px', background: isInitializing ? '#111' : '#fff', padding: '10px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #222' }}>
                    {isInitializing ? (
                        <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid #333', borderTop: '3px solid #ff3333', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    ) : (
                        <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(displayUrl)}`}
                            alt="QR Code"
                            style={{ width: '100%', height: '100%' }}
                        />
                    )}
                </div>

                <div style={{ flex: 1, minWidth: '350px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                        <div style={{ color: '#666', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '1px', fontWeight: '600' }}>Phished Url For Target Victim</div>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <input
                                readOnly
                                value={displayUrl}
                                style={{ flex: 1, background: '#0d0d0d', border: '1px solid #222', color: isInitializing ? '#444' : '#00ff9d', padding: '10px 12px', fontSize: '0.95rem', borderRadius: '4px', fontFamily: 'monospace' }}
                            />
                            <button className="cyber-btn-copy" onClick={handleCopy} disabled={isInitializing} style={{ background: '#00ff9d', color: '#000', border: 'none', padding: '10px 18px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.8rem', borderRadius: '4px' }}>COPY</button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '30px', marginTop: '15px', alignItems: 'flex-end', background: 'rgba(255,255,255,0.03)', padding: '15px', borderRadius: '4px', border: '1px solid #111' }}>
                        <div className="stat-item">
                            <div style={{ color: '#666', fontSize: '0.7rem', letterSpacing: '1px', marginBottom: '6px', fontWeight: '600' }}>THREAT TIERS</div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <CapabilityBadge active={config.ghost_dom_enabled} label="GHOST" color="#ff3333" />
                                <CapabilityBadge active={config.titan_mode_enabled} label="TITAN" color="#ff6600" />
                                <CapabilityBadge active={config.bitb_enabled} label="BITB" color="#00ff00" />
                                <CapabilityBadge active={config.tycoon_enabled} label="TYCOON" color="#00d4ff" />
                                <CapabilityBadge active={config.apex_reality_fork} label="APEX" color="#ff00ff" />
                            </div>
                        </div>

                        <div className="stat-item">
                            <div style={{ color: '#666', fontSize: '0.7rem', letterSpacing: '1px', marginBottom: '3px' }}>CAPTURES</div>
                            <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '1.6rem', fontFamily: 'monospace' }}>{credentialsCount}</div>
                        </div>

                        <div className="stat-item">
                            <div style={{ color: '#666', fontSize: '0.7rem', letterSpacing: '1px' }}>STATUS</div>
                            <div style={{ color: isInitializing ? '#ff9800' : '#00ff9d', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                {isInitializing ? 'INITIALIZING...' : 'ONLINE'}
                            </div>
                        </div>

                        <div style={{ flex: 1 }}></div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <button className="cyber-btn-border" onClick={onVerify} disabled={verifying || isInitializing} style={{ background: 'transparent', color: '#666', border: '1px solid #222', padding: '6px 12px', fontSize: '0.65rem', cursor: 'pointer' }}>
                                {verifying ? 'CHECKING...' : 'FORCE VERIFY'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {(verifyResult || isInitializing) && (
                <div style={{ padding: '15px 25px', background: 'rgba(0,0,0,0.5)', borderTop: '1px solid #111', color: isInitializing ? '#888' : (verifyResult.status === 'alive' ? '#00ff9d' : '#ff3333'), fontSize: '0.9rem', fontFamily: 'monospace' }}>
                    <i className={isInitializing ? "fas fa-sync fa-spin" : `fas fa-${verifyResult.status === 'alive' ? 'check-circle' : 'exclamation-triangle'}`}></i>
                    {isInitializing ? ' [SYSTEM] Deploying instrumentation & preparing secure tunnel...' : ` ${verifyResult.message}`}
                </div>
            )}

            <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .cyber-btn-copy:hover { background: #00cc7e !important; }
                .cyber-btn-border:hover { border-color: #444 !important; color: #666 !important; }
            `}</style>
        </div>
    );
}
export default LureDashboard;
