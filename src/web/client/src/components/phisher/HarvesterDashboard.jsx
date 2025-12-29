import React from 'react';

function HarvesterDashboard({ credentials, cerberusResults, onCheckReuse, zeusAttacks, onLaunchZeus, onStopZeus }) {
    return (
        <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="cyber-header" style={{ borderBottom: '1px solid #333', padding: '10px 15px' }}>
                <h3 style={{ margin: 0, fontSize: '0.9rem' }}><i className="fas fa-skull"></i> CREDENTIAL_HARVESTER</h3>
                <span className="cyber-badge" style={{ background: '#ffbd2e', color: '#000', padding: '2px 8px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                    {credentials.length}
                </span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                {credentials.length === 0 ? (
                    <div className="empty-state" style={{ textAlign: 'center', padding: '40px', color: '#444' }}>
                        <i className="fas fa-inbox" style={{ fontSize: '2rem', marginBottom: '10px' }}></i>
                        <p style={{ fontSize: '0.8rem' }}>NO DATA CAPTURED</p>
                    </div>
                ) : (
                    credentials.map((cred, i) => (
                        <div key={i} style={{ background: '#111', padding: '10px', marginBottom: '5px', borderLeft: '3px solid #ffbd2e' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#666' }}>
                                <span>{new Date(cred.timestamp).toLocaleTimeString()}</span>
                                <span style={{ color: '#00d2ff' }}>SRC: {cred.source}</span>
                            </div>
                            {cred.type === 'credential' ? (
                                <div style={{ marginTop: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ color: '#fff', fontSize: '0.85rem' }}><span style={{ color: '#ffbd2e' }}>U:</span> {cred.username}</div>
                                        <div style={{ color: '#fff', fontSize: '0.85rem' }}><span style={{ color: '#ffbd2e' }}>P:</span> {cred.password}</div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        {!cerberusResults[i] ? (
                                            <button
                                                onClick={() => onCheckReuse(cred, i)}
                                                className="cyber-btn"
                                                style={{ padding: '2px 6px', fontSize: '0.6rem', border: '1px solid #ffbd2e' }}
                                            >
                                                CHECK REUSE
                                            </button>
                                        ) : cerberusResults[i].status === 'checking' ? (
                                            <span style={{ fontSize: '0.6rem', color: '#888' }}><i className="fas fa-spin fa-spinner"></i> CHECKING...</span>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'flex-end' }}>
                                                {Object.entries(cerberusResults[i]).map(([target, status]) => (
                                                    <div key={target} style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                                        <span style={{ fontSize: '0.6rem', color: status.includes('VALID') ? '#00ff9d' : '#ff3333', border: '1px solid', borderColor: status.includes('VALID') ? '#00ff9d' : '#333', padding: '1px 4px', borderRadius: '2px' }}>
                                                            {target}: {status}
                                                        </span>
                                                        {target === 'Office 365' && status.includes('VALID') && (
                                                            <>
                                                                {zeusAttacks[i]?.status === 'running' ? (
                                                                    <button onClick={() => onStopZeus(i)} className="cyber-btn" style={{ background: '#ff3333', color: '#fff', fontSize: '0.6rem', padding: '2px 5px' }}>STOP ZEUS ⚡</button>
                                                                ) : (
                                                                    <button onClick={() => onLaunchZeus(cred, i)} className="cyber-btn" style={{ background: '#ff3333', color: '#000', fontSize: '0.6rem', padding: '2px 5px' }}>LAUNCH ZEUS ⚡</button>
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
