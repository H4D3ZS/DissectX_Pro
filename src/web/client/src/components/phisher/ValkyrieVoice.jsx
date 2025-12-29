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
        <div style={{ padding: '40px', height: '100%', overflowY: 'auto' }}>
            <h1 style={{ margin: '0 0 30px 0', color: '#ffbd2e' }}><i className="fas fa-headset"></i> VALKYRIE VOICE OPS</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                <div className="cyber-card" style={{ padding: '25px', borderColor: '#ffbd2e' }}>
                    <h3 style={{ marginTop: 0, color: '#ffbd2e' }}>VOICE SYNTHESIS</h3>

                    <label style={{ color: '#888' }}>Select Voice</label>
                    <select className="cyber-input" style={{ width: '100%', background: '#000' }} value={selectedVoice} onChange={e => setSelectedVoice(e.target.value)}>
                        {voices.map(v => <option key={v.voice_id} value={v.voice_id}>{v.name}</option>)}
                    </select>

                    <label style={{ color: '#888', marginTop: '10px' }}>Script Template</label>
                    <select className="cyber-input" style={{ width: '100%', background: '#000' }} value={selectedTemplate} onChange={e => onTemplateSelect(e.target.value)}>
                        <option value="">-- Custom --</option>
                        {Object.entries(templates).map(([key, t]) => <option key={key} value={key}>{t.name}</option>)}
                    </select>

                    <textarea className="cyber-input" style={{ width: '100%', height: '150px', marginTop: '10px' }} value={text} onChange={e => setText(e.target.value)} />

                    <button className="cyber-btn" style={{ width: '100%', background: '#ffbd2e', color: '#000' }} onClick={onGenerate} disabled={generating}>
                        {generating ? 'GENERATING...' : 'GENERATE AUDIO'}
                    </button>
                </div>

                <div>
                    <div className="cyber-card" style={{ padding: '25px' }}>
                        <h3>PREVIEW</h3>
                        {audioUrl ? <audio controls src={audioUrl} style={{ width: '100%' }} /> : 'NO AUDIO'}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ValkyrieVoice;
