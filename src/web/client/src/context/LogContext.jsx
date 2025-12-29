import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import socket from '../utils/socket';

const LogContext = createContext();

export const useLogs = () => {
    const context = useContext(LogContext);
    if (!context) {
        throw new Error('useLogs must be used within a LogProvider');
    }
    return context;
};

export const LogProvider = ({ children }) => {
    const [logs, setLogs] = useState([]);

    const addLog = useCallback((message, level = 'INFO') => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs(prev => [...prev.slice(-199), { timestamp, message, level }]);
    }, []);

    const clearLogs = useCallback(() => {
        socket.emit('request_clear_logs');
        setLogs([]);
    }, []);

    useEffect(() => {
        let logBuffer = [];
        let throttleTimer = null;

        const processBuffer = () => {
            if (logBuffer.length === 0) return;
            const batch = [...logBuffer];
            logBuffer = [];
            setLogs(prev => {
                const combined = [...prev, ...batch];
                return combined.slice(-200);
            });
            throttleTimer = null;
        };

        const handleLog = (data) => {
            const timestamp = new Date().toLocaleTimeString();
            const message = data.data || (typeof data === 'string' ? data : JSON.stringify(data));
            const level = data.level || 'INFO';

            logBuffer.push({ timestamp, message, level });

            if (!throttleTimer) {
                throttleTimer = setTimeout(processBuffer, 100); // 100ms batching
            }
        };

        const handleClear = () => setLogs([]);

        socket.on('log', handleLog);
        socket.on('clear_logs', handleClear);

        // Initial system log
        addLog('SYSTEM_INITIALIZED: Mission Control Online', 'SUCCESS');

        return () => {
            socket.off('log', handleLog);
            socket.off('clear_logs', handleClear);
        };
    }, [addLog]);

    return (
        <LogContext.Provider value={{ logs, addLog, clearLogs }}>
            {children}
        </LogContext.Provider>
    );
};
