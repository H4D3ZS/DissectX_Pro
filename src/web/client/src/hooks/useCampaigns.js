import { useState, useCallback } from 'react';
import socket from '../utils/socket';

export function useCampaigns() {
    const [status, setStatus] = useState('idle');
    const [lureUrl, setLureUrl] = useState(null);
    const [targetUrl, setTargetUrl] = useState('');
    const [verifyResult, setVerifyResult] = useState(null);
    const [verifying, setVerifying] = useState(false);

    const handleAutoPhish = useCallback(async (url) => {
        if (!url) return;
        setStatus('cloning');
        setLureUrl(null);

        try {
            const response = await fetch('/api/hexstrike/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tool: 'evilginx2', target: url })
            });
            if (!response.ok) setStatus('error');
        } catch (error) {
            console.error("AutoPhish failed:", error);
            setStatus('error');
        }
    }, []);

    const handleSelectTemplate = useCallback(async (path) => {
        setStatus('cloning');
        setLureUrl(null);
        try {
            const res = await fetch('/api/phisher/select-template', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ template_path: path })
            });
            if (res.ok) {
                const data = await res.json();
                setLureUrl(data.lure_url);
                setStatus('active');
            }
        } catch (e) {
            console.error("Template selection failed:", e);
        }
    }, []);

    const handleVerify = useCallback(async (url) => {
        if (!url) return;
        setVerifying(true);
        try {
            const res = await fetch('/api/hexstrike/verify-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            const data = await res.json();
            setVerifyResult(data);
        } catch (e) {
            console.error("Verification failed:", e);
        } finally {
            setVerifying(false);
        }
    }, []);

    return {
        status, setStatus,
        lureUrl, setLureUrl,
        targetUrl, setTargetUrl,
        verifyResult, verifying,
        handleAutoPhish,
        handleSelectTemplate,
        handleVerify
    };
}
