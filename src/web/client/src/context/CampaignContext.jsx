import React, { createContext, useContext, useState, useEffect } from 'react';
import socket from '../utils/socket';

const CampaignContext = createContext();

export const useCampaignState = () => {
    const context = useContext(CampaignContext);
    if (!context) {
        throw new Error('useCampaignState must be used within a CampaignProvider');
    }
    return context;
};

export const CampaignProvider = ({ children }) => {
    const [status, setStatus] = useState('idle');
    const [lureUrl, setLureUrl] = useState(null);
    const [targetUrl, setTargetUrl] = useState('');
    const [verifyResult, setVerifyResult] = useState(null);
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        const recoverState = async () => {
            try {
                const res = await fetch('/api/phisher/status');
                const data = await res.json();
                if (data.status === 'success' && data.mission) {
                    const { status: mStatus, lure_url, target_url } = data.mission;

                    // Only update if we have meaningful data
                    if (mStatus && mStatus !== 'idle') {
                        setStatus(mStatus);
                        if (lure_url) setLureUrl(lure_url);
                        if (target_url) setTargetUrl(target_url);
                    }
                }
            } catch (e) {
                console.warn("[CampaignContext] Failed to recover mission state:", e);
            }
        };

        // Initial check
        recoverState();

        // Polling Fallback (Every 3s) - Ensures UI catches up if sockets fail
        const pollInterval = setInterval(recoverState, 3000);

        const handleLog = (data) => {
            const text = data.data || (typeof data === 'string' ? data : JSON.stringify(data));

            // Centralized Phishing Orchestration from Logs
            if (text.toUpperCase().includes("SPIDERMAN OPERATION ACTIVE")) {
                setStatus('active');
                recoverState(); // Force sync
            }

            if (text.toUpperCase().includes("LURE_URL:")) {
                const match = text.match(/LURE_URL:\s*(https?:\/\/\S+)/i);
                if (match) {
                    const capturedUrl = match[1].trim();
                    setLureUrl(capturedUrl);
                    setStatus('active');
                }
            }
        };

        socket.on('log', handleLog);
        return () => {
            socket.off('log', handleLog);
            clearInterval(pollInterval);
        };
    }, []);

    const value = {
        status, setStatus,
        lureUrl, setLureUrl,
        targetUrl, setTargetUrl,
        verifyResult, setVerifyResult,
        verifying, setVerifying
    };

    return (
        <CampaignContext.Provider value={value}>
            {children}
        </CampaignContext.Provider>
    );
};
