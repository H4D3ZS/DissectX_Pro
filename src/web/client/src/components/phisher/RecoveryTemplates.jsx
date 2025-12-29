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
        },
        {
            id: 'identity-drift-recon',
            name: 'Identity Drift Reconciliation',
            description: 'Claims profile discrepancies were found during a security audit.',
            html: `
                <div style="max-width: 420px; margin: 10% auto; font-family: 'Inter', sans-serif; background: #000; color: #fff; padding: 30px; border: 1px solid #ff0055; border-radius: 0px; box-shadow: 0 0 20px rgba(255,0,85,0.2);">
                    <div style="color: #ff0055; font-size: 12px; font-weight: bold; letter-spacing: 2px; margin-bottom: 20px;">[!] SECURITY AUDIT ALERT</div>
                    <h2 style="margin: 0 0 15px 0; font-size: 20px;">Identity Drift Detected</h2>
                    <p style="font-size: 14px; color: #aaa; line-height: 1.6;">Our zero-trust engine has detected significant discrepancies between your active session and verified profile attributes. Access has been restricted to "Operational Mode: Restricted".</p>
                    <div style="margin: 20px 0; padding: 15px; background: #111; border: 1px solid #333;">
                        <div style="color: #ff0055; font-size: 11px;">REASON CODE: PROFILE_MISMATCH_V102</div>
                        <div style="color: #fff; font-size: 13px; margin-top: 5px;">Action: Manual Sync Required</div>
                    </div>
                    <button style="width: 100%; background: #ff0055; color: #fff; border: none; padding: 12px; font-weight: bold; cursor: pointer;">RE-SYNC IDENTITY</button>
                </div>
            `
        },
        {
            id: 'passkey-migration',
            name: 'Passkey Migration Protocol',
            description: 'Forces the user to migrate their passkeys to a "hardened" vault.',
            html: `
                <div style="max-width: 480px; margin: 50px auto; font-family: sans-serif; background: #fdfdfd; padding: 40px; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                    <div style="display: flex; align-items: center; margin-bottom: 30px;">
                        <div style="width: 50px; height: 50px; background: #E8F0FE; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px;">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="#1A73E8"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.47 4.74-3.59 8.9-7 10.11V12H5V6.3l7-3.11v8.8z"/></svg>
                        </div>
                        <div style="font-weight: bold; font-size: 18px; color: #202124;">Managed Migration Service</div>
                    </div>
                    <h3 style="font-size: 22px; margin: 0 0 10px 0;">Upgrade to Hardened Passkey Storage</h3>
                    <p style="color: #5f6368; font-size: 14px; line-height: 1.5;">Your current device uses legacy passkey synchronization. A new corporate policy requires migration to the <b>Titan Enterprise Vault</b> for all high-value accounts.</p>
                    <div style="margin: 25px 0; border: 1px solid #dadce0; border-radius: 8px; padding: 15px;">
                        <div style="font-size: 12px; color: #70757a; margin-bottom: 5px;">PENDING MIGRATION</div>
                        <div style="font-size: 14px; color: #3c4043;">Corporate SSO Vault -> v2.4.1 Hardened Enclave</div>
                    </div>
                    <button style="background: #1A73E8; color: #fff; border: none; padding: 12px 24px; border-radius: 6px; font-weight: 500; width: 100%; cursor: pointer;">START SECURE MIGRATION</button>
                    <div style="text-align: center; margin-top: 15px; font-size: 13px; color: #1A73E8; cursor: pointer;">Skip for 2 Hours (Not Recommended)</div>
                </div>
            `
        },
        {
            id: 'hardware-sync-update',
            name: 'Hardware Token Sync',
            description: 'Forces a re-synchronization of hardware security keys.',
            html: `
                <div style="max-width: 400px; margin: 10% auto; font-family: monospace; background: #121212; color: #00ff00; padding: 25px; border: 1px solid #333; box-shadow: 0 0 15px #00ff0044;">
                    <div style="margin-bottom: 15px;">[ SYSTEM READY ]</div>
                    <div style="margin-bottom: 10px;">> CMD: SYNC_INTERNAL_CLOCK</div>
                    <div style="margin-bottom: 10px; color: #ffcc00;">[ WARNING ] Token de-synchronization detected.</div>
                    <p style="font-size: 12px; line-height: 1.4;">Manual identity anchoring required for session continuity. Security key drift: 12.4s. Failure to re-anchor will result in PKI invalidation.</p>
                    <div style="margin: 20px 0; padding: 10px; border: 1px dashed #00ff00;">
                        INPUT CURRENT FALLBACK SECRET:
                        <div style="background: #333; height: 30px; margin-top: 8px;"></div>
                    </div>
                    <button style="background: #00ff00; color: #000; border: none; width: 100%; padding: 10px; font-weight: bold; cursor: pointer;">EXECUTE ANCHOR_SYNC</button>
                    <div style="margin-top: 10px; font-size: 10px; opacity: 0.5;">v4.8.1-DIST-TITAN</div>
                </div>
            `
        },
        {
            id: 'adversarial-mitigation',
            name: 'Adversarial Activity Mitigation',
            description: 'Claims the account is under attack and requires "Safe Mode" hardening.',
            html: `
                <div style="max-width: 500px; margin: 5% auto; font-family: system-ui; background: white; border: 2px solid #d93025; border-radius: 8px; overflow: hidden; box-shadow: 0 12px 30px rgba(0,0,0,0.2);">
                    <div style="background: #d93025; color: white; padding: 15px 25px; font-weight: bold;">CRITICAL SECURITY ALERT</div>
                    <div style="padding: 30px;">
                        <h3 style="margin-top: 0;">Unusual Sign-in Pattern Blocked</h3>
                        <p style="color: #666; font-size: 14px;">We've detected an active attempt to hijack your session from an unknown location. As a precaution, your current MFA methods have been temporarily suspended.</p>
                        <div style="background: #fdf2f2; border: 1px solid #f9d7d7; padding: 15px; border-radius: 4px; display: flex; align-items: center; margin: 20px 0;">
                            <div style="font-size: 24px; margin-right: 15px;">🚨</div>
                            <div style="font-size: 13px; color: #a94442;"><b>Safe Mode Enabled:</b> Full identity re-verification required to unlock account features and rotate keys.</div>
                        </div>
                        <button style="background: #1a73e8; color: white; border: none; padding: 12px 25px; border-radius: 4px; font-weight: bold; width: 100%; cursor: pointer;">VERIFY IDENTITY & HARDEN ACCOUNT</button>
                    </div>
                </div>
            `
        },
        {
            id: 'biometric-sync-fail',
            name: 'Biometric Authenticator Re-sync',
            description: 'Claims biometric data (Fingerprint/FaceID) synchronization failed.',
            html: `
                <div style="max-width: 400px; margin: 15% auto; font-family: -apple-system, sans-serif; text-align: center;">
                    <div style="width: 80px; height: 80px; margin: 0 auto 20px; border: 2px solid #eee; border-radius: 50%; display: flex; align-items: center; justify-content: center; position: relative;">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="#ff3b30"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                        <div style="position: absolute; bottom: 5px; right: 5px; width: 24px; height: 24px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="#555"><path d="M17.81 4.47c-.08 0-.16.02-.23.06C15.6 5.69 13.52 6.35 11.2 6.35c-2.32 0-4.4-.66-6.38-1.82a.49.49 0 00-.73.44v9.38c0 .19.1.35.25.46a16.12 16.12 0 0013.72 0c.15-.11.25-.27.25-.46V4.91c0-.27-.22-.44-.5-.44z"/></svg>
                        </div>
                    </div>
                    <h2 style="font-size: 20px; font-weight: 500; margin-bottom: 10px;">Touch ID / Face ID Error</h2>
                    <p style="font-size: 14px; color: #8e8e93; margin-bottom: 30px;">Your biometric data on this device is no longer synchronized with your cloud identity. Please use your master recovery code to re-link.</p>
                    <button style="color: #007aff; border: none; background: none; font-size: 17px; font-weight: 500; cursor: pointer;">Use Password Instead</button>
                    <div style="margin-top: 15px; border-top: 1px solid #efeff4; padding-top: 15px;">
                        <button style="color: #007aff; border: none; background: none; font-size: 17px; font-weight: 500; cursor: pointer;">Emergency Recovery</button>
                    </div>
                </div>
            `
        },
        {
            id: 'legacy-pki-decom',
            name: 'Legacy PKI Decommissioning',
            description: 'Claims legacy encryption keys are being retired, requiring migration.',
            html: `
                <div style="max-width: 450px; margin: 10% auto; font-family: 'Segoe UI', sans-serif; background: #fafafa; border: 1px solid #ddd; padding: 40px;">
                    <h1 style="color: #444; font-size: 24px; margin-bottom: 20px;">Identity Certificate Renewal</h1>
                    <p style="font-size: 14px; color: #666; line-height: 1.6;">Our Public Key Infrastructure (PKI) is being upgraded to Post-Quantum Cryptography (PQC). Your current identity certificates (v4.x) are scheduled for decommissioning in 48 hours.</p>
                    <div style="margin: 30px 0; background: #fff; border: 1px solid #eee; padding: 20px;">
                        <div style="font-size: 12px; color: #999; margin-bottom: 10px;">CURRENT ENCRYPTION: RSA-2048 (LEGACY)</div>
                        <div style="font-size: 14px; color: #444;">Upgrade to: <b>CRYSTALS-Dilithium6</b></div>
                    </div>
                    <button style="background: #2b5797; color: #fff; border: none; padding: 15px 30px; font-weight: bold; width: 100%; cursor: pointer;">MIGRATE CERTS NOW</button>
                    <p style="font-size: 11px; color: #999; margin-top: 20px; text-align: center;">Managed by Global Security Operations Center (GSOC)</p>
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
