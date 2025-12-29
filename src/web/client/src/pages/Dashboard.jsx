import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCampaigns } from '../hooks/useCampaigns';
import { useLogs } from '../context/LogContext';

function Dashboard() {
    const [uploading, setUploading] = useState(false);
    const [file, setFile] = useState(null);
    const { status, lureUrl, targetUrl } = useCampaigns();
    const { logs } = useLogs();
    const logsEndRef = useRef(null);

    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/upload', {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            if (data.success) {
                window.location.href = data.redirect || '/';
            } else {
                alert('Upload failed: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="dashboard-container fade-in">
            <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
                <div>
                    <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>DissectX Dashboard</h1>
                    <p className="text-secondary" style={{ fontSize: '1.1rem' }}>Advanced Binary Analysis & Reverse Engineering Platform</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div className="status-indicator online" style={{ background: 'rgba(0, 255, 157, 0.1)', color: '#00ff9d', padding: '5px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', border: '1px solid #00ff9d' }}>
                        <span className="dot" style={{ background: '#00ff9d' }}></span> CORE_ENGINE: OPERATIONAL
                    </div>
                </div>
            </div>

            <div className="layout-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2rem' }}>
                <div style={{ display: 'flex', gap: '2rem' }}>
                    {/* Mission Status Section */}
                    <div className="glass-panel" style={{ borderLeft: '4px solid #ff3333', padding: '20px', flex: 1.2 }}>
                        <h2 style={{ marginBottom: '1.5rem', fontWeight: 700, fontSize: '1.2rem', color: '#ff3333' }}>
                            <i className="fas fa-satellite-dish me-2"></i> ACTIVE MISSION STATUS
                        </h2>
                        {status === 'idle' ? (
                            <div style={{ color: '#555', fontStyle: 'italic' }}>NO ACTIVE INGRESS DETECTED</div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '4px', border: '1px solid #222' }}>
                                    <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: '4px' }}>TARGET_UPSTREAM</div>
                                    <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: '0.9rem' }}>{targetUrl || 'N/A'}</div>
                                </div>
                                <div style={{ background: 'rgba(255,51,51,0.05)', padding: '12px', borderRadius: '4px', border: '1px solid rgba(255,51,51,0.2)' }}>
                                    <div style={{ fontSize: '0.7rem', color: '#ff3333', marginBottom: '4px', fontWeight: 'bold' }}>PHISHED_URL_FOR_TARGET_VICTIM</div>
                                    <a href={lureUrl} target="_blank" rel="noreferrer" style={{ color: '#00ff9d', fontFamily: 'monospace', fontSize: '1rem', textDecoration: 'none', wordBreak: 'break-all' }}>
                                        {lureUrl || 'WAITING_FOR_DEPLOYMENT...'}
                                    </a>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <div style={{ flex: 1, background: '#111', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.6rem', color: '#666' }}>SESSION_STATUS</div>
                                        <div style={{ color: '#00ff9d', fontWeight: 'bold', fontSize: '0.8rem' }}>{status.toUpperCase()}</div>
                                    </div>
                                    <Link to="/phisher" className="btn btn-sm btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px' }}>
                                        OPEN MISSION CONTROL
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Upload Section */}
                    <div className="upload-section glass-panel" style={{ flex: 1 }}>
                        <h2 style={{ marginBottom: '1.5rem', fontWeight: 300, fontSize: '1.2rem' }}><i className="fas fa-microchip me-2" style={{ color: 'var(--primary)' }}></i> Quick Analysis</h2>
                        <form onSubmit={handleUpload}>
                            <div className="file-drop-area" onClick={() => document.getElementById('fileInput').click()} style={{ padding: '30px' }}>
                                <input type="file" onChange={handleFileChange} id="fileInput" hidden />
                                <div className="upload-content">
                                    <i className="fas fa-cloud-upload-alt fa-2x" style={{ color: 'var(--primary)', marginBottom: '10px' }}></i>
                                    <h4 style={{ fontSize: '0.9rem' }}>{file ? file.name : "Drop Binary Here"}</h4>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary btn-block" disabled={!file || uploading}>
                                {uploading ? "Analyzing..." : "Start Analysis"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Tools Grid moved to bottom or separate row if needed, but keeping original tools */}
            <div style={{ marginTop: '3rem' }}>
                <h2 style={{ marginBottom: '1.5rem', fontWeight: 300, fontSize: '1.5rem' }}>Tactical Modules</h2>
                <div className="grid-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                    <Link to="/mobile-rev" className="card device-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                        <div className="card-icon"><i className="fas fa-mobile-alt"></i></div>
                        <h3>Mobile RE</h3>
                        <span className="badge badge-primary">NEW</span>
                    </Link>

                    <Link to="/pentest" className="card device-card" style={{ borderLeft: '4px solid #ff9800' }}>
                        <div className="card-icon" style={{ color: '#ff9800' }}><i className="fas fa-shield-alt"></i></div>
                        <h3>VulnChain</h3>
                    </Link>

                    <Link to="/phisher" className="card device-card" style={{ borderLeft: '4px solid #ff3333' }}>
                        <div className="card-icon" style={{ color: '#ff3333' }}><i className="fas fa-fish"></i></div>
                        <h3>Mission Control</h3>
                    </Link>

                    <Link to="/decompiler" className="card device-card">
                        <div className="card-icon"><i className="fas fa-code"></i></div>
                        <h3>Static Decompiler</h3>
                    </Link>

                    <Link to="/debugger" className="card device-card">
                        <div className="card-icon"><i className="fas fa-bug"></i></div>
                        <h3>Dynamic Debugger</h3>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
