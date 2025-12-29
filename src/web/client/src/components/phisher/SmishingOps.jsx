import React from 'react';

function SmishingOps({
    provider = 'adb',
    setProvider = () => { },
    config = {},
    setConfig = () => { },
    numbers = '',
    setNumbers = () => { },
    message = 'Default security notice: {lure}',
    setMessage = () => { },
    lureUrl = '',
    onLaunch = () => { }
}) {
    return (
        <div style={{ padding: '20px 25px', height: '100%', overflowY: 'auto' }}>
            <h1 style={{ margin: '0 0 20px 0', fontSize: '1.6rem', color: '#00d2ff', fontWeight: 'bold' }}><i className="fas fa-comment-dots"></i> SMISHING OPERATIONS</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px' }}>
                <div>
                    <div className="cyber-card" style={{ padding: '15px 20px', borderColor: '#00d2ff' }}>
                        <h3 style={{ marginTop: 0, color: '#00d2ff', borderBottom: '1px solid #333', paddingBottom: '10px', fontSize: '0.95rem', fontWeight: 'bold' }}>CAMPAIGN SETUP</h3>

                        <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
                            {['adb', 'twilio', 'semaphore'].map(p => (
                                <button
                                    key={p}
                                    className="cyber-btn"
                                    onClick={() => setProvider(p)}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        fontSize: '0.8rem',
                                        background: provider === p ? '#00d2ff' : '#111',
                                        color: provider === p ? '#000' : '#888',
                                        border: `1px solid ${provider === p ? '#00d2ff' : '#333'}`,
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {p.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        {/* Add provider specific fields here if needed or pass as child */}

                        <label style={{ display: 'block', color: '#666', margin: '15px 0 6px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>TARGET LIST</label>
                        <textarea
                            className="cyber-input"
                            style={{ width: '100%', height: '90px', background: '#000', border: '1px solid #333', padding: '12px', fontSize: '0.9rem' }}
                            value={numbers}
                            onChange={e => setNumbers(e.target.value)}
                        />

                        <label style={{ display: 'block', color: '#666', margin: '15px 0 6px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>MESSAGE TEMPLATE</label>
                        <textarea
                            className="cyber-input"
                            style={{ width: '100%', height: '70px', background: '#000', border: '1px solid #333', padding: '12px', fontSize: '0.9rem' }}
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                        />

                        <button
                            className="cyber-btn"
                            onClick={onLaunch}
                            style={{ width: '100%', marginTop: '15px', padding: '12px', background: '#003366', color: '#00d2ff', fontWeight: 'bold', fontSize: '0.9rem' }}
                        >
                            LAUNCH SMS BLAST
                        </button>
                    </div>
                </div>

                {/* Preview */}
                <div>
                    <div style={{ border: '12px solid #222', borderRadius: '30px', background: '#fff', color: '#000', padding: '20px', minHeight: '400px' }}>
                        <div style={{ background: '#e5e5ea', padding: '15px', borderRadius: '15px' }}>
                            {message.replace('{lure}', lureUrl || 'http://bit.ly/secure-login')}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SmishingOps;
