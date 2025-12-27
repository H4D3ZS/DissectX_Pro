import { useState, useEffect } from 'react';

export const useMobileScanner = () => {
    const [activeTab, setActiveTab] = useState('apk'); // apk, ipa, frida, mobsf
    const [uploading, setUploading] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileContent, setFileContent] = useState('');
    const [fridaDevices, setFridaDevices] = useState([]);
    const [fridaStatus, setFridaStatus] = useState('');
    const [mobsfUrl, setMobsfUrl] = useState('http://localhost:9090');
    const [mobsfKey, setMobsfKey] = useState('');

    const handleApkUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const upRes = await fetch('/api/mobile/upload', { method: 'POST', body: formData }).then(r => r.json());
            if (upRes.error) throw new Error(upRes.error);

            // Trigger Analysis
            const anRes = await fetch('/api/mobile/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: upRes.path })
            }).then(r => r.json());

            setAnalysisResult(anRes);
        } catch (err) {
            alert("Analysis failed: " + err.message);
        } finally {
            setUploading(false);
        }
    };

    const loadFile = async (file) => {
        setSelectedFile(file);
        try {
            const res = await fetch(`/api/mobile/file_content?root=${analysisResult.source_root}&path=${file.path}`).then(r => r.json());
            setFileContent(res.content);
        } catch (err) {
            console.error(err);
            setFileContent('Failed to load file content.');
        }
    };

    const loadDevices = async () => {
        try {
            const res = await fetch('/api/mobile/frida/devices').then(r => r.json());
            setFridaDevices(res.devices || []);
        } catch (err) {
            console.error(err);
            setFridaDevices([]);
        }
    };

    const bypassSSL = async (deviceId) => {
        setFridaStatus("Injecting SSL Pinning Bypass...");
        try {
            const res = await fetch('/api/mobile/frida/ssl_pinning', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ device_id: deviceId })
            }).then(r => r.json());
            setFridaStatus(res.message || res.error);
        } catch (err) {
            setFridaStatus("Bypass failed: " + err.message);
        }
    };

    useEffect(() => {
        if (activeTab === 'frida') loadDevices();
    }, [activeTab]);

    return {
        activeTab, setActiveTab,
        uploading,
        analysisResult, setAnalysisResult,
        selectedFile, setSelectedFile,
        fileContent, setFileContent,
        fridaDevices,
        fridaStatus, setFridaStatus,
        mobsfUrl, setMobsfUrl,
        mobsfKey, setMobsfKey,
        handleApkUpload,
        loadFile,
        loadDevices,
        bypassSSL
    };
};
