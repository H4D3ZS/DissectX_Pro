import React from 'react';

function HarvesterDashboard({ credentials, cerberusResults, onCheckReuse, zeusAttacks, onLaunchZeus, onStopZeus }) {
    return (
        <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="cyber-header" style={{ borderBottom: '1px solid #333', padding: '10px 15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 'bold', letterSpacing: '1px' }}><i className="fas fa-skull"></i> CREDENTIAL_HARVESTER</h3>
                <span className="cyber-badge" style={{ background: '#ffbd2e', color: '#000', padding: '2px 10px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                    {credentials.length}
                </span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                {credentials.length === 0 ? (
                    <div className="empty-state" style={{ textAlign: 'center', padding: '60px', color: '#444' }}>
                        <i className="fas fa-inbox" style={{ fontSize: '3rem', marginBottom: '15px' }}></i>
                        <p style={{ fontSize: '1rem', fontWeight: '500' }}>NO DATA CAPTURED</p>
                    </div>
                ) : (
                    credentials.map((cred, i) => (
                        <div key={i} style={{ background: '#111', padding: '10px 12px', marginBottom: '8px', borderLeft: '3px solid #ffbd2e', borderRadius: '4px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#888', fontWeight: '600', marginBottom: '6px' }}>
                                <span>{new Date(cred.timestamp).toLocaleTimeString()}</span>
                                <span style={{ color: '#00d2ff' }}>SRC: {cred.source}</span>
                            </div>
                            {cred.type === 'credential' ? (
                                <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '4px' }}><span style={{ color: '#ffbd2e', fontWeight: 'bold' }}>U:</span> {cred.username}</div>
                                        <div style={{ color: '#fff', fontSize: '0.9rem' }}><span style={{ color: '#ffbd2e', fontWeight: 'bold' }}>P:</span> {cred.password}</div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        {!cerberusResults[i] ? (
                                            <button
                                                onClick={() => onCheckReuse(cred, i)}
                                                className="cyber-btn"
                                                style={{ padding: '6px 12px', fontSize: '0.8rem', border: '1px solid #ffbd2e', background: 'transparent', color: '#ffbd2e', cursor: 'pointer', borderRadius: '4px' }}
                                            >
                                                CHECK REUSE
                                            </button>
                                        ) : cerberusResults[i].status === 'checking' ? (
                                            <span style={{ fontSize: '0.8rem', color: '#888' }}><i className="fas fa-spin fa-spinner"></i> CHECKING...</span>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'flex-end' }}>
                                                {Object.entries(cerberusResults[i]).map(([target, status]) => (
                                                    <div key={target} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                        <span style={{ fontSize: '0.75rem', color: status.includes('VALID') ? '#00ff9d' : '#ff3333', border: '1px solid', borderColor: status.includes('VALID') ? '#00ff9d' : '#333', padding: '3px 8px', borderRadius: '4px', fontWeight: '600' }}>
                                                            {target}: {status}
                                                        </span>
                                                        {target === 'Office 365' && status.includes('VALID') && (
                                                            <>
                                                                {zeusAttacks[i]?.status === 'running' ? (
                                                                    <button onClick={() => onStopZeus(i)} className="cyber-btn" style={{ background: '#ff3333', color: '#fff', fontSize: '0.75rem', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', border: 'none' }}>STOP ZEUS ⚡</button>
                                                                ) : (
                                                                    <button onClick={() => onLaunchZeus(cred, i)} className="cyber-btn" style={{ background: '#ff3333', color: '#000', fontSize: '0.75rem', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', border: 'none', fontWeight: 'bold' }}>LAUNCH ZEUS ⚡</button>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ color: '#aaa', fontStyle: 'italic', marginTop: '5px', fontSize: '0.8rem' }}>{cred.data}</div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default HarvesterDashboard;
