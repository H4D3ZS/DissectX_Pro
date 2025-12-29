import { useState, useEffect, useRef, useCallback } from 'react';
import socket from '../utils/socket';
import { usePhishTemplates } from './usePhishTemplates';
import { useCampaigns } from './useCampaigns';
import { useIntercept } from './useIntercept';

export function usePhisher() {
    const [logs, setLogs] = useState([]);
    const [statusMessage, setStatusMessage] = useState('SYSTEM READY');
    const logsEndRef = useRef(null);

    // Specialized Domain Hooks
    const { templates, loadingTemplates, fetchPhishTemplates } = usePhishTemplates();
    const {
        status, setStatus, lureUrl, setLureUrl, targetUrl, setTargetUrl,
        verifyResult, verifying, handleAutoPhish, handleSelectTemplate, handleVerify
    } = useCampaigns();
    const {
        credentials, fetchCredentials, cerberusResults, zeusAttacks,
        handleCheckReuse, handleLaunchZeus, handleStopZeus
    } = useIntercept();

    useEffect(() => {
        fetchPhishTemplates();
        const interval = setInterval(fetchCredentials, 5000);

        const onLog = (msg) => {
            const text = typeof msg === 'string' ? msg : (msg.data || JSON.stringify(msg));
            setLogs(prev => [...prev.slice(-99), text]);
            if (text.includes("ACTIVE") || text.includes("URL")) setStatus('active');
        };

        socket.on('log', onLog);

        return () => {
            clearInterval(interval);
            socket.off('log', onLog);
        };
    }, [fetchPhishTemplates, fetchCredentials, setStatus]);

    const orchestratedAutoPhish = useCallback(async () => {
        setStatusMessage('INITIALIZING ATTACK VECTOR...');
        setLogs(prev => [...prev, `[*] Initiating Auto-Phish for: ${targetUrl}`]);
        await handleAutoPhish(targetUrl);
    }, [handleAutoPhish, targetUrl]);

    const handleManualUpload = useCallback(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await fetch('/api/phisher/import-lure', { method: 'POST', body: formData });
            if (res.ok) {
                const data = await res.json();
                setLogs(prev => [...prev.slice(-99), `[+] Manual lure uploaded: ${data.lure_url}`]);
                setLureUrl(data.lure_url);
                setStatus('active');
            }
        } catch (err) {
            console.error("Upload failed:", err);
            setLogs(prev => [...prev.slice(-99), `[-] Upload failed: ${err.message}`]);
        }
    }, [setLureUrl, setStatus]);

    return {
        // State
        targetUrl, setTargetUrl,
        status, statusMessage,
        logs, logsEndRef,
        credentials,
        lureUrl,
        templates, loadingTemplates,
        cerberusResults,
        zeusAttacks,
        verifyResult, verifying,

        // Actions
        handleVerify: () => handleVerify(lureUrl),
        handleSelectTemplate,
        handleCheckReuse,
        handleLaunchZeus,
        handleStopZeus,
        handleAutoPhish: orchestratedAutoPhish,
        handleManualUpload
    };
}
