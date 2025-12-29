import React from 'react';

function ValkyrieVoice({
    voices = [],
    voicesLoading = false,
    templates = {},
    selectedVoice = '',
    setSelectedVoice = () => { },
    selectedTemplate = '',
    onTemplateSelect = () => { },
    text = '',
    setText = () => { },
    onGenerate = () => { },
    generating = false,
    audioUrl = '',
    chameleonData = {}
}) {
    return (
        <div style={{ padding: '20px 25px', height: '100%', overflowY: 'auto' }}>
            <h1 style={{ margin: '0 0 20px 0', fontSize: '1.6rem', color: '#ffbd2e', fontWeight: 'bold' }}><i className="fas fa-headset"></i> VALKYRIE VOICE OPS</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="cyber-card" style={{ padding: '20px', borderColor: '#ffbd2e' }}>
                    <h3 style={{ marginTop: 0, color: '#ffbd2e', fontSize: '1rem', fontWeight: 'bold' }}>VOICE SYNTHESIS</h3>

                    <label style={{ color: '#666', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px', display: 'block' }}>Select Voice</label>
                    <select className="cyber-input" style={{ width: '100%', background: '#000', padding: '10px', fontSize: '0.9rem' }} value={selectedVoice} onChange={e => setSelectedVoice(e.target.value)}>
                        {voices.map(v => <option key={v.voice_id} value={v.voice_id}>{v.name}</option>)}
                    </select>

                    <label style={{ color: '#666', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '12px', marginBottom: '4px', display: 'block' }}>Script Template</label>
                    <select className="cyber-input" style={{ width: '100%', background: '#000', padding: '10px', fontSize: '0.9rem' }} value={selectedTemplate} onChange={e => onTemplateSelect(e.target.value)}>
                        <option value="">-- Custom --</option>
                        {Object.entries(templates).map(([key, t]) => <option key={key} value={key}>{t.name}</option>)}
                    </select>

                    <textarea className="cyber-input" style={{ width: '100%', height: '120px', marginTop: '12px', padding: '12px', fontSize: '0.9rem' }} value={text} onChange={e => setText(e.target.value)} />

                    <button className="cyber-btn" style={{ width: '100%', marginTop: '15px', background: '#ffbd2e', color: '#000', fontWeight: 'bold', padding: '12px' }} onClick={onGenerate} disabled={generating}>
                        {generating ? 'GENERATING...' : 'GENERATE AUDIO'}
                    </button>
                </div>

                <div>
                    <div className="cyber-card" style={{ padding: '20px' }}>
                        <h3 style={{ marginTop: 0, fontSize: '1rem', fontWeight: 'bold' }}>PREVIEW</h3>
                        {audioUrl ? <audio controls src={audioUrl} style={{ width: '100%', marginTop: '10px' }} /> : <div style={{ color: '#444', fontStyle: 'italic', marginTop: '10px' }}>NO AUDIO GENERATED</div>}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ValkyrieVoice;
