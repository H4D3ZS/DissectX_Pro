import React from 'react';

function PuppeteerGod({ sessions, activeSid, setActiveSid, chatInput, setChatInput, onSend, chatEndRef, sirenEnabled }) {
    return (
        <div style={{ padding: '0px', height: '100%', display: 'flex' }}>
            <div style={{ width: '300px', borderRight: '1px solid #333', background: '#050505' }}>
                <div style={{ padding: '15px', borderBottom: '1px solid #333', color: '#ff00ff' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem' }}><i className="fas fa-users"></i> ACTIVE VICTIMS</h3>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {Object.values(sessions).map(s => (
                        <div
                            key={s.sid}
                            onClick={() => setActiveSid(s.sid)}
                            style={{
                                padding: '15px',
                                background: activeSid === s.sid ? '#1a1a1a' : 'transparent',
                                borderLeft: activeSid === s.sid ? '4px solid #ff00ff' : '4px solid transparent',
                                cursor: 'pointer'
                            }}
                        >
                            <div style={{ color: '#fff' }}>{s.id.substring(0, 8)}...</div>
                            <div style={{ fontSize: '0.7rem', color: '#00ff9d' }}>● ONLINE</div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0a0a0a' }}>
                {!activeSid ? (
                    <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>SELECT A VICTIM</div>
                ) : (
                    <>
                        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                            {sessions[activeSid]?.log.map((msg, i) => (
                                <div key={i} style={{ alignSelf: msg.from === 'admin' ? 'flex-end' : 'flex-start', background: msg.from === 'admin' ? '#333' : '#ff00ff', padding: '10px' }}>
                                    {msg.text}
                                </div>
                            ))}
                            <div ref={chatEndRef}></div>
                        </div>
                        <div style={{ padding: '20px', display: 'flex', gap: '10px' }}>
                            <input type="text" className="cyber-input" style={{ flex: 1 }} value={chatInput} onChange={e => setChatInput(e.target.value)} />
                            <button className="cyber-btn" onClick={onSend}>SEND</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default PuppeteerGod;
