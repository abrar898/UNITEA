'use client';

import { useState, useEffect } from 'react';

export function useBackendConnection() {
    const [isConnected, setIsConnected] = useState<boolean | null>(null);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        const checkConnection = async () => {
            try {
                const response = await fetch('/api/health');
                if (response.ok) {
                    const data = await response.json();
                    if (data.status === 'connected') {
                        setIsConnected(true);
                    } else {
                        setIsConnected(false);
                    }
                } else {
                    setIsConnected(false);
                }
            } catch (error) {
                setIsConnected(false);
            } finally {
                setIsChecking(false);
            }
        };

        // Initial check
        checkConnection();

        // Re-check every 10 seconds
        intervalId = setInterval(checkConnection, 10000);

        return () => clearInterval(intervalId);
    }, []);

    return { isConnected, isChecking };
}
