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
        <div style={{ padding: '40px', height: '100%', overflowY: 'auto' }}>
            <h1 style={{ margin: '0 0 30px 0', color: '#00d2ff' }}><i className="fas fa-comment-dots"></i> SMISHING OPERATIONS</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
                <div>
                    <div className="cyber-card" style={{ padding: '25px', borderColor: '#00d2ff' }}>
                        <h3 style={{ marginTop: 0, color: '#00d2ff', borderBottom: '1px solid #333', paddingBottom: '15px' }}>CAMPAIGN SETUP</h3>

                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                            {['adb', 'twilio', 'semaphore'].map(p => (
                                <button
                                    key={p}
                                    className="cyber-btn"
                                    onClick={() => setProvider(p)}
                                    style={{
                                        flex: 1,
                                        background: provider === p ? '#00d2ff' : '#111',
                                        color: provider === p ? '#000' : '#888',
                                        border: `1px solid ${provider === p ? '#00d2ff' : '#333'}`
                                    }}
                                >
                                    {p.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        {/* Add provider specific fields here if needed or pass as child */}

                        <label style={{ display: 'block', color: '#888', margin: '10px 0' }}>TARGET LIST</label>
                        <textarea
                            className="cyber-input"
                            style={{ width: '100%', height: '100px', background: '#000', border: '1px solid #333', padding: '15px' }}
                            value={numbers}
                            onChange={e => setNumbers(e.target.value)}
                        />

                        <label style={{ display: 'block', color: '#888', margin: '20px 0 10px' }}>MESSAGE TEMPLATE</label>
                        <textarea
                            className="cyber-input"
                            style={{ width: '100%', height: '80px', background: '#000', border: '1px solid #333', padding: '15px' }}
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                        />

                        <button
                            className="cyber-btn"
                            onClick={onLaunch}
                            style={{ width: '100%', marginTop: '20px', padding: '15px', background: '#003366', color: '#00d2ff' }}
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
