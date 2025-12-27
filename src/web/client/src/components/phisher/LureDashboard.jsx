import React from 'react';

function LureDashboard({ lureUrl, config, status, credentialsCount, verifyResult, verifying, onVerify }) {
    // Show placeholder if no lure but status is cloning
    const isInitializing = status === 'cloning';

    if (!lureUrl && !isInitializing) return null;

    const displayUrl = lureUrl ? (config.medusa_enabled
        ? `${window.location.origin}/lure/${btoa(lureUrl).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
        : lureUrl) : 'GENERATING_TUNNEL_ENDPOINT...';

    const handleCopy = () => {
        if (lureUrl) navigator.clipboard.writeText(displayUrl);
    };

    return (
        <div className="lure-box cyber-card" style={{ padding: '0', borderColor: isInitializing ? '#666' : (config.medusa_enabled ? '#00ff00' : '#00ff9d'), background: '#050505', overflow: 'hidden', marginBottom: '25px', opacity: isInitializing ? 0.7 : 1 }}>
            <div style={{ background: isInitializing ? '#111' : (config.medusa_enabled ? 'rgba(0,255,0,0.1)' : 'rgba(0,255,157,0.1)'), padding: '12px 20px', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: isInitializing ? '#666' : (config.medusa_enabled ? '#00ff00' : '#00ff9d'), letterSpacing: '1px' }}>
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
                        <div style={{ color: '#555', fontSize: '0.65rem', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' }}>Public Access URL</div>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <input
                                readOnly
                                value={displayUrl}
                                style={{ flex: 1, background: '#0d0d0d', border: '1px solid #222', color: isInitializing ? '#444' : '#00ff9d', padding: '10px', fontSize: '0.85rem', borderRadius: '2px', fontFamily: 'monospace' }}
                            />
                            <button className="cyber-btn-copy" onClick={handleCopy} disabled={isInitializing} style={{ background: '#00ff9d', color: '#000', border: 'none', padding: '10px 15px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.75rem' }}>COPY</button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '40px', marginTop: '20px', alignItems: 'flex-end' }}>
                        <div className="stat-item">
                            <div style={{ color: '#444', fontSize: '0.6rem', letterSpacing: '1px' }}>EVASION</div>
                            <div style={{ color: (config.bitb_enabled || config.tycoon_enabled) ? '#ff3333' : (config.titan_mode_enabled ? '#ff6600' : (config.ghost_dom_enabled ? '#ff3333' : '#666')), fontWeight: 'bold', fontSize: '0.8rem' }}>
                                {(config.bitb_enabled || config.tycoon_enabled) ? 'OVERLORD (ELITE)' : (config.titan_mode_enabled ? 'TITAN (HIGH)' : (config.ghost_dom_enabled ? 'GHOST (MID)' : 'NONE'))}
                            </div>
                        </div>
                        <div className="stat-item">
                            <div style={{ color: '#444', fontSize: '0.6rem', letterSpacing: '1px' }}>CLOAKING</div>
                            <div style={{ color: config.medusa_enabled ? '#00ff00' : '#ff3333', fontWeight: 'bold', fontSize: '0.8rem' }}>{config.medusa_enabled ? 'ACTIVE (MEDUSA)' : 'DISABLED'}</div>
                        </div>
                        <div className="stat-item">
                            <div style={{ color: '#444', fontSize: '0.6rem', letterSpacing: '1px' }}>CAPTURES</div>
                            <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '1.4rem', fontFamily: 'monospace' }}>{credentialsCount}</div>
                        </div>
                        <div className="stat-item">
                            <div style={{ color: '#444', fontSize: '0.6rem', letterSpacing: '1px' }}>STATUS</div>
                            <div style={{ color: isInitializing ? '#ff9800' : '#00ff9d', fontWeight: 'bold', fontSize: '0.8rem' }}>
                                {isInitializing ? 'INITIALIZING...' : 'ONLINE'}
                            </div>
                        </div>
                        <div style={{ flex: 1 }}></div>
                        <button className="cyber-btn-border" onClick={onVerify} disabled={verifying || isInitializing} style={{ background: 'transparent', color: '#444', border: '1px solid #222', padding: '8px 15px', fontSize: '0.7rem', cursor: 'pointer' }}>
                            {verifying ? 'CHECKING...' : 'FORCE VERIFY'}
                        </button>
                    </div>
                </div>
            </div>

            {(verifyResult || isInitializing) && (
                <div style={{ padding: '12px 20px', background: 'rgba(0,0,0,0.4)', borderTop: '1px solid #111', color: isInitializing ? '#666' : (verifyResult.status === 'alive' ? '#00ff9d' : '#ff3333'), fontSize: '0.75rem', fontFamily: 'monospace' }}>
                    <i className={isInitializing ? "fas fa-sync fa-spin" : `fas fa-${verifyResult.status === 'alive' ? 'check-circle' : 'exclamation-triangle'}`}></i>
                    {isInitializing ? ' [SYSTEM] Deploying instrumentation & preparing secure tunnel...' : ` ${verifyResult.message}`}
                </div>
            )}

            <style jsx>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .cyber-btn-copy:hover { background: #00cc7e !important; }
                .cyber-btn-border:hover { border-color: #444 !important; color: #666 !important; }
            `}</style>
        </div>
    );
}
export default LureDashboard;
