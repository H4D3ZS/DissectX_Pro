import React from 'react';

const RecoveryTemplates = () => {
    const templates = [
        {
            id: 'passkey-sync-fail',
            name: 'Passkey Sync Failure',
            description: 'Triggers a recovery flow by claiming a passkey synchronization error.',
            html: `
                <div style="max-width: 400px; margin: 100px auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: center;">
                    <div style="font-size: 60px; margin-bottom: 20px;">⚠️</div>
                    <h1 style="font-size: 22px; font-weight: 600; color: #1a1a1a; margin-bottom: 10px;">Passkey Synchronization Failed</h1>
                    <p style="font-size: 15px; color: #5f6368; line-height: 1.5; margin-bottom: 30px;">
                        We were unable to verify your passkey on this device. For security reasons, you must complete a manual recovery to prevent account lockout.
                    </p>
                    <button style="background: #1a73e8; color: white; border: none; padding: 12px 30px; border-radius: 4px; font-size: 14px; font-weight: 500; cursor: pointer;">
                        Recover Account Now
                    </button>
                    <p style="font-size: 12px; color: #9aa0a6; margin-top: 20px;">Reference ID: ERR-PK-SYNC-882</p>
                </div>
            `
        },
        {
            id: 'security-key-reval',
            name: 'Security Key Re-validation',
            description: 'Asks the user to re-validate their identity using a fallback method.',
            html: `
                <div style="max-width: 450px; margin: 80px auto; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: white; padding: 40px; border: 1px solid #dee2e6; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                    <img src="https://img.icons8.com/color/96/000000/shield.png" style="width: 48px; margin-bottom: 20px;">
                    <h2 style="font-size: 24px; color: #333; margin-bottom: 15px;">Mandatory Security Re-validation</h2>
                    <p style="color: #666; font-size: 14px; line-height: 1.6; margin-bottom: 25px;">
                        A security policy change requires all users to re-validate their hardware keys or trusted devices. Failure to re-validate within 24 hours will result in temporary suspension of external access.
                    </p>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 4px; text-align: left; margin-bottom: 25px; border-left: 4px solid #0078d4;">
                        <span style="font-size: 12px; font-weight: bold; color: #0078d4;">ACTION REQUIRED</span><br/>
                        <span style="font-size: 13px; color: #444;">Please provide your current security fallback credentials to continue.</span>
                    </div>
                    <button style="background: #0078d4; color: white; border: none; padding: 12px 25px; border-radius: 4px; width: 100%; cursor: pointer; font-weight: bold;">
                        Start Re-validation
                    </button>
                </div>
            `
        }
    ];

    return (
        <div style={{ padding: '20px' }}>
            <h3 style={{ color: '#ff6600', fontSize: '0.8rem', letterSpacing: '2px', marginBottom: '20px' }}>APEX RECOVERY TEMPLATES</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {templates.map(t => (
                    <div key={t.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #333', borderRadius: '8px', padding: '20px' }}>
                        <div style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '10px' }}>{t.name}</div>
                        <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '20px' }}>{t.description}</div>
                        <button className="dx-button small" style={{ width: '100%' }}>SELECT TEMPLATE</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RecoveryTemplates;
