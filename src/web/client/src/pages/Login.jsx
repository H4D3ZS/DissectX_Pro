import React, { useState } from 'react';
import { useLocation } from 'wouter';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [, setLocation] = useLocation();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('dx_token', data.token);
                localStorage.setItem('dx_user', data.user);
                // Force hard reload to update App state immediately
                window.location.href = '/';
            } else {
                setError(data.error || 'Access Denied');
                setIsLoading(false);
            }
        } catch (err) {
            setError('Connection Failure');
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            height: '100vh',
            background: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"JetBrains Mono", monospace'
        }}>
            <div className="login-card" style={{
                width: '400px',
                background: '#050505',
                border: '1px solid #333',
                padding: '40px',
                borderRadius: '8px',
                boxShadow: '0 0 50px rgba(0, 210, 255, 0.1)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <i className="fas fa-dna" style={{ fontSize: '3rem', color: '#00d2ff', marginBottom: '15px' }}></i>
                    <h2 style={{ color: '#fff', fontSize: '1.5rem', margin: 0, letterSpacing: '4px' }}>DISSECTX PRO</h2>
                    <p style={{ color: '#666', fontSize: '0.8rem', marginTop: '5px' }}>UNIFIED OFFENSIVE INTELLIGENCE</p>
                </div>

                {error && (
                    <div style={{
                        background: 'rgba(255, 51, 51, 0.1)',
                        border: '1px solid #ff3333',
                        color: '#ff3333',
                        padding: '10px',
                        fontSize: '0.8rem',
                        textAlign: 'center',
                        marginBottom: '20px'
                    }}>
                        <i className="fas fa-exclamation-triangle"></i> {error.toUpperCase()}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', color: '#888', fontSize: '0.75rem', marginBottom: '8px' }}>IDENTITY</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{
                                width: '100%',
                                background: '#111',
                                border: '1px solid #333',
                                color: '#00d2ff',
                                padding: '12px',
                                fontFamily: 'inherit',
                                fontSize: '1rem',
                                outline: 'none'
                            }}
                            autoFocus
                        />
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ display: 'block', color: '#888', fontSize: '0.75rem', marginBottom: '8px' }}>ACCESS KEY</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                width: '100%',
                                background: '#111',
                                border: '1px solid #333',
                                color: '#00d2ff',
                                padding: '12px',
                                fontFamily: 'inherit',
                                fontSize: '1rem',
                                outline: 'none'
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: isLoading ? '#333' : '#00d2ff',
                            color: isLoading ? '#666' : '#000',
                            border: 'none',
                            fontWeight: 'bold',
                            cursor: isLoading ? 'not-allowed' : 'pointer',
                            fontSize: '1rem',
                            letterSpacing: '1px'
                        }}
                    >
                        {isLoading ? 'AUTHENTICATING...' : 'ESTABLISH LINK'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
