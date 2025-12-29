import React from 'react';

function TemplateGallery({ templates, loadingTemplates, onSelectTemplate }) {
    return (
        <div className="cyber-card" style={{ marginTop: '20px', padding: '20px' }}>
            <h3 style={{ color: '#00ff9d', fontSize: '0.9rem', marginBottom: '15px' }}>
                <i className="fas fa-images"></i> PHISH TEMPLATE GALLERY
            </h3>

            {Object.keys(templates).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', border: '1px dashed #333' }}>
                    {loadingTemplates ? 'SCANNING LIBRARY...' : 'NO TEMPLATES FOUND'}
                </div>
            ) : (
                Object.entries(templates).map(([category, items]) => (
                    <div key={category} style={{ marginBottom: '20px' }}>
                        <div style={{ fontSize: '0.75rem', color: '#ff3333', borderBottom: '1px solid #333666', paddingBottom: '5px', marginBottom: '15px', fontWeight: 'bold' }}>
                            <i className="fas fa-layer-group"></i> {category.toUpperCase()}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '15px' }}>
                            {items.map(tpl => (
                                <div
                                    key={tpl.path}
                                    onClick={() => onSelectTemplate(tpl.path)}
                                    className="cyber-input"
                                    style={{
                                        padding: '15px 10px',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem',
                                        textAlign: 'center',
                                        background: 'rgba(255,51,51,0.02)',
                                        transition: 'all 0.15s',
                                        border: '1px solid #1a1a1a',
                                        borderRadius: '4px'
                                    }}
                                    onMouseOver={e => {
                                        e.currentTarget.style.borderColor = '#ff3333';
                                        e.currentTarget.style.background = 'rgba(255,51,51,0.05)';
                                    }}
                                    onMouseOut={e => {
                                        e.currentTarget.style.borderColor = '#1a1a1a';
                                        e.currentTarget.style.background = 'rgba(255,51,51,0.02)';
                                    }}
                                >
                                    <i className="fas fa-file-code" style={{ display: 'block', fontSize: '1.8rem', marginBottom: '10px', color: '#888' }}></i>
                                    {tpl.name}
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}

            <div style={{ marginTop: '15px', fontSize: '0.7rem', color: '#555', fontStyle: 'italic' }}>
                <i className="fas fa-info-circle"></i> Add your own .html files to <code>src/web/templates/phisher/[Category]/</code>
            </div>
        </div>
    );
}

export default TemplateGallery;
