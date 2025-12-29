import { useState, useEffect } from 'react';

export function useConfig() {
    const [config, setConfig] = useState({
        medusa_enabled: false,
        siren_enabled: false,
        vps_bind: false,
        local_dev: false,
        strict_stealth: false,
        hydra_enabled: false,
        ghost_dom_enabled: false,
        titan_mode_enabled: false,
        bitb_enabled: false,
        tycoon_enabled: false,
        whisper_enabled: false,
        apex_enabled: false,
        apex_reality_fork: false,
        apex_trust_anchors: false,
        apex_meta_modal: false,
        apex_identity_drift: false,
        custom_domain: '',
        openai_api_key: '',
        socks5_proxy: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/settings');
            if (res.ok) {
                const data = await res.json();
                setConfig(prev => ({ ...prev, ...data }));
            }
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    const updateSettings = async (newConfig) => {
        try {
            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newConfig)
            });
            if (res.ok) {
                const data = await res.json();
                setConfig(data.settings);
                return true;
            }
        } catch (e) { console.error(e); }
        return false;
    };

    return { config, updateSettings, loading, refresh: fetchSettings };
}
