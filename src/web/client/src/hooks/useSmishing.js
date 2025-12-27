import { useState, useCallback } from 'react';

export function useSmishing() {
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);

    const broadcastSms = useCallback(async (provider, numbers, message) => {
        setLoading(true);
        try {
            const res = await fetch('/api/smishing/broadcast', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider, numbers, message })
            });
            if (res.ok) {
                const data = await res.json();
                setResults(data);
                return data;
            }
        } catch (err) {
            console.error("Smishing Broadcast Fail:", err);
        } finally {
            setLoading(false);
        }
        return null;
    }, []);

    return { broadcastSms, loading, results };
}
