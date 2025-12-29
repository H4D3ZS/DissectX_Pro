import { useCallback } from 'react';
import { useLogs } from '../context/LogContext';
import { useCampaignState } from '../context/CampaignContext';
import socket from '../utils/socket';

export function useCampaigns() {
    const { addLog } = useLogs();
    const {
        status, setStatus,
        lureUrl, setLureUrl,
        targetUrl, setTargetUrl,
        verifyResult, setVerifyResult,
        verifying, setVerifying
    } = useCampaignState();

    const handleAutoPhish = useCallback(async (rawUrl) => {
        if (!rawUrl) return;

        // Sanitize URL: Remove hash fragments that confuse Evilginx
        const url = rawUrl.split('#')[0].trim();

        setStatus('cloning');
        setLureUrl(null);
        addLog(`[*] Triggering Hydra Autophish for: ${url}`, 'INFO');

        try {
            const response = await fetch('/api/hexstrike/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tool: 'evilginx2', target: url })
            });
            if (!response.ok) {
                setStatus('error');
                addLog(`[-] Autophish request failed: ${response.statusText}`, 'ERROR');
            } else {
                addLog(`[+] Autophish request admitted to core`, 'SUCCESS');
            }
        } catch (error) {
            console.error("AutoPhish failed:", error);
            setStatus('error');
            addLog(`[-] Autophish network error: ${error.message}`, 'ERROR');
        }
    }, [addLog]);

    const handleSelectTemplate = useCallback(async (path) => {
        setStatus('cloning');
        setLureUrl(null);
        addLog(`[*] Selecting template: ${path}`, 'INFO');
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
                addLog(`[+] Template deployed: ${data.lure_url}`, 'SUCCESS');
            } else {
                addLog(`[-] Template selection failed`, 'ERROR');
            }
        } catch (e) {
            console.error("Template selection failed:", e);
            addLog(`[-] Template selection error: ${e.message}`, 'ERROR');
        }
    }, [addLog]);

    const handleVerify = useCallback(async (url) => {
        if (!url) return;
        setVerifying(true);
        addLog(`[*] Verifying lure accessibility: ${url}`, 'INFO');
        try {
            const res = await fetch('/api/hexstrike/verify-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            const data = await res.json();
            setVerifyResult(data);
            if (data.active) {
                addLog(`[+] Lure verified ACTIVE`, 'SUCCESS');
            } else {
                addLog(`[-] Lure appears DOWN or BLOCKED`, 'ERROR');
            }
        } catch (e) {
            console.error("Verification failed:", e);
            addLog(`[-] Verification error: ${e.message}`, 'ERROR');
        } finally {
            setVerifying(false);
        }
    }, [addLog]);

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
