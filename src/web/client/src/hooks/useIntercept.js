import { useState, useCallback } from 'react';

export function useIntercept() {
    const [credentials, setCredentials] = useState([]);
    const [cerberusResults, setCerberusResults] = useState({});
    const [zeusAttacks, setZeusAttacks] = useState({});

    const fetchCredentials = useCallback(async () => {
        try {
            const res = await fetch('/api/phisher/credentials');
            if (res.ok) {
                const data = await res.json();
                setCredentials(data);
            }
        } catch (e) {
            console.error("Failed to fetch credentials:", e);
        }
    }, []);

    const handleCheckReuse = useCallback(async (user, pwd) => {
        try {
            const res = await fetch('/api/cerberus/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: user, password: pwd })
            });
            const data = await res.json();
            setCerberusResults(prev => ({ ...prev, [user]: data }));
        } catch (e) {
            console.error("Cerberus check failed:", e);
        }
    }, []);

    const handleLaunchZeus = useCallback(async (target, type) => {
        try {
            const res = await fetch('/api/phisher/zeus/launch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ target, type })
            });
            if (res.ok) {
                setZeusAttacks(prev => ({ ...prev, [target]: 'running' }));
            }
        } catch (e) {
            console.error("Zeus launch failed:", e);
        }
    }, []);

    const handleStopZeus = useCallback(async (target) => {
        try {
            const res = await fetch('/api/phisher/zeus/stop', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ target })
            });
            if (res.ok) {
                setZeusAttacks(prev => {
                    const next = { ...prev };
                    delete next[target];
                    return next;
                });
            }
        } catch (e) {
            console.error("Zeus stop failed:", e);
        }
    }, []);

    return {
        credentials,
        fetchCredentials,
        cerberusResults,
        zeusAttacks,
        handleCheckReuse,
        handleLaunchZeus,
        handleStopZeus
    };
}
