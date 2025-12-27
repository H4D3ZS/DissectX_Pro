import { useState, useCallback, useEffect } from 'react';

export function useValkyrie() {
    const [voices, setVoices] = useState([]);
    const [templates, setTemplates] = useState({});
    const [loading, setLoading] = useState(false);

    const fetchValkyrieData = useCallback(async () => {
        setLoading(true);
        try {
            const [vRes, tRes] = await Promise.all([
                fetch('/api/valkyrie/voices'),
                fetch('/api/valkyrie/templates')
            ]);
            if (vRes.ok) setVoices(await vRes.json());
            if (tRes.ok) setTemplates(await tRes.json());
        } catch (err) {
            console.error("Valkyrie Fetch Fail:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchValkyrieData();
    }, [fetchValkyrieData]);

    const generateSpeech = useCallback(async (text, voice_id) => {
        try {
            const res = await fetch('/api/valkyrie/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, voice_id })
            });
            if (res.ok) {
                const data = await res.json();
                return data.audio_url;
            }
        } catch (err) {
            console.error("Speech Generation Fail:", err);
        }
        return null;
    }, []);

    return { voices, templates, loading, generateSpeech, refresh: fetchValkyrieData };
}
