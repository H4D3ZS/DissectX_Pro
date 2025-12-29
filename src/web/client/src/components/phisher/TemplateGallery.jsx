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
                        <div style={{ fontSize: '0.7rem', color: '#4da6ff', borderBottom: '1px solid #003366', paddingBottom: '3px', marginBottom: '10px', fontWeight: 'bold' }}>
                            {category.toUpperCase()}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
                            {items.map(tpl => (
                                <div
                                    key={tpl.path}
                                    onClick={() => onSelectTemplate(tpl.path)}
                                    className="cyber-input"
                                    style={{
                                        padding: '10px',
                                        cursor: 'pointer',
                                        fontSize: '0.8rem',
                                        textAlign: 'center',
                                        background: 'rgba(0,210,255,0.05)',
                                        transition: 'all 0.2s',
                                        border: '1px solid #111'
                                    }}
                                    onMouseOver={e => e.currentTarget.style.borderColor = '#00d2ff'}
                                    onMouseOut={e => e.currentTarget.style.borderColor = '#111'}
                                >
                                    <i className="fas fa-file-code" style={{ display: 'block', fontSize: '1.5rem', marginBottom: '8px', color: '#00d2ff' }}></i>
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
