import { useState, useCallback } from 'react';

export function usePhishTemplates() {
    const [templates, setTemplates] = useState({});
    const [loadingTemplates, setLoadingTemplates] = useState(false);

    const fetchPhishTemplates = useCallback(async () => {
        setLoadingTemplates(true);
        try {
            const res = await fetch('/api/phisher/templates');
            if (res.ok) {
                const data = await res.json();
                setTemplates(data);
            }
        } catch (e) {
            console.error("Failed to fetch templates:", e);
        } finally {
            setLoadingTemplates(false);
        }
    }, []);

    return {
        templates,
        loadingTemplates,
        fetchPhishTemplates
    };
}
