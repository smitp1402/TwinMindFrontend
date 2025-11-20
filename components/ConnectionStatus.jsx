import React, { useState, useEffect } from 'react';
import connectionManager from '../utils/connectionManager';
import styles from '../styles/ConnectionStatus.module.css';

export default function ConnectionStatus() {
    const [isConnected, setIsConnected] = useState(false);
    const [isReconnecting, setIsReconnecting] = useState(false);

    useEffect(() => {
        // Subscribe to connection status changes
        const unsubscribe = connectionManager.subscribe((connected) => {
            setIsConnected(connected);

            // Show reconnecting state briefly when transitioning to connected
            if (connected && !isConnected) {
                setIsReconnecting(true);
                setTimeout(() => setIsReconnecting(false), 1000);
            }
        });

        // Set initial reconnecting state if not connected
        if (!connectionManager.getStatus()) {
            setIsReconnecting(true);
        }

        return unsubscribe;
    }, [isConnected]);

    return (
        <div className={`${styles.statusContainer} ${isConnected ? styles.connected : styles.disconnected}`}>
            <div className={styles.statusIndicator}>
                <div className={`${styles.dot} ${isReconnecting && !isConnected ? styles.pulsing : ''}`}></div>
                <span className={styles.statusText}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                </span>
            </div>
        </div>
    );
}
