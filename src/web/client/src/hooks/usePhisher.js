import { useState, useEffect, useRef, useCallback } from 'react';
import { useLogs } from '../context/LogContext';
import socket from '../utils/socket';
import { usePhishTemplates } from './usePhishTemplates';
import { useCampaigns } from './useCampaigns';
import { useIntercept } from './useIntercept';

export function usePhisher() {
    const { logs, addLog } = useLogs();
    const [statusMessage, setStatusMessage] = useState('SYSTEM READY');
    const logsEndRef = useRef(null);

    // Specialized Domain Hooks
    const { templates, loadingTemplates, fetchPhishTemplates } = usePhishTemplates();
    const {
        status, setStatus, lureUrl, setLureUrl, targetUrl, setTargetUrl,
        verifyResult, verifying, handleAutoPhish, handleSelectTemplate, handleVerify
    } = useCampaigns();
    const {
        credentials, fetchCredentials, cerberusResults, zeusAttacks, ragnarokExtractions,
        handleCheckReuse, handleLaunchZeus, handleStopZeus
    } = useIntercept();

    // 1. Initial Setup (Mount Only)
    useEffect(() => {
        fetchPhishTemplates();
        const interval = setInterval(fetchCredentials, 10000); // 10s is plenty for background polling
        return () => clearInterval(interval);
    }, [fetchPhishTemplates, fetchCredentials]); // Stable deps

    const orchestratedAutoPhish = useCallback(async () => {
        setStatusMessage('INITIALIZING ATTACK VECTOR...');
        addLog(`[*] Initiating Auto-Phish for: ${targetUrl}`, 'INFO');
        await handleAutoPhish(targetUrl);
    }, [handleAutoPhish, targetUrl, addLog]);

    const handleManualUpload = useCallback(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await fetch('/api/phisher/import-lure', { method: 'POST', body: formData });
            if (res.ok) {
                const data = await res.json();
                addLog(`[+] Manual lure uploaded: ${data.lure_url}`, 'SUCCESS');
                setLureUrl(data.lure_url);
                setStatus('active');
            }
        } catch (err) {
            console.error("Upload failed:", err);
            addLog(`[-] Upload failed: ${err.message}`, 'ERROR');
        }
    }, [setLureUrl, setStatus, addLog]);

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
        ragnarokExtractions,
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
