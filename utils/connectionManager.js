import React from 'react';

// Connection Manager for Backend Health Checks and Auto-Reconnection

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
const HEALTH_CHECK_ENDPOINT = `${BACKEND_URL}/health`;
const CHECK_INTERVAL_CONNECTED = 5000; // 5 seconds when connected (faster disconnection detection)
const CHECK_INTERVAL_DISCONNECTED = 5000; // 5 seconds when disconnected
const INITIAL_RETRY_DELAY = 2000; // 2 seconds
const MAX_RETRY_DELAY = 30000; // 30 seconds

class ConnectionManager {
    constructor() {
        this.isConnected = false;
        this.listeners = [];
        this.checkInterval = null;
        this.retryDelay = INITIAL_RETRY_DELAY;
        this.isChecking = false;
    }

    // Subscribe to connection status changes
    subscribe(callback) {
        this.listeners.push(callback);
        // Immediately notify the new listener of current status
        callback(this.isConnected);

        return () => {
            this.listeners = this.listeners.filter(listener => listener !== callback);
        };
    }

    // Notify all listeners of status change
    notifyListeners() {
        this.listeners.forEach(callback => callback(this.isConnected));
    }

    // Check backend health
    async checkHealth() {
        if (this.isChecking) return;

        this.isChecking = true;

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout for faster detection

            const response = await fetch(HEALTH_CHECK_ENDPOINT, {
                method: 'GET',
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            clearTimeout(timeoutId);

            const wasConnected = this.isConnected;
            this.isConnected = response.ok;

            if (this.isConnected && !wasConnected) {
                console.log('✅ Backend connected');
                this.retryDelay = INITIAL_RETRY_DELAY; // Reset retry delay on successful connection
            } else if (!this.isConnected && wasConnected) {
                console.log('❌ Backend disconnected');
            }

            if (wasConnected !== this.isConnected) {
                this.notifyListeners();
            }

            this.scheduleNextCheck();
        } catch (error) {
            const wasConnected = this.isConnected;
            this.isConnected = false;

            if (wasConnected) {
                console.log('❌ Backend disconnected:', error.message);
                this.notifyListeners();
            }

            // Exponential backoff for retries
            this.scheduleNextCheck();
        } finally {
            this.isChecking = false;
        }
    }

    // Schedule the next health check
    scheduleNextCheck() {
        if (this.checkInterval) {
            clearTimeout(this.checkInterval);
        }

        const delay = this.isConnected
            ? CHECK_INTERVAL_CONNECTED
            : Math.min(this.retryDelay, MAX_RETRY_DELAY);

        if (!this.isConnected) {
            // Exponential backoff: double the delay for next retry
            this.retryDelay = Math.min(this.retryDelay * 2, MAX_RETRY_DELAY);
        }

        this.checkInterval = setTimeout(() => this.checkHealth(), delay);
    }

    // Start monitoring
    start() {
        console.log('🔄 Starting connection manager...');
        this.checkHealth(); // Initial check
    }

    // Stop monitoring
    stop() {
        if (this.checkInterval) {
            clearTimeout(this.checkInterval);
            this.checkInterval = null;
        }
    }

    // Get current connection status
    getStatus() {
        return this.isConnected;
    }
}

// Singleton instance
const connectionManager = new ConnectionManager();

// React hook for using connection status
export function useConnectionStatus() {
    if (typeof window === 'undefined') {
        // Server-side rendering
        return { isConnected: false, backendUrl: BACKEND_URL };
    }

    const [isConnected, setIsConnected] = React.useState(connectionManager.getStatus());

    React.useEffect(() => {
        const unsubscribe = connectionManager.subscribe(setIsConnected);
        return unsubscribe;
    }, []);

    return { isConnected, backendUrl: BACKEND_URL };
}

// Initialize connection manager (call this once in your app)
export function initializeConnectionManager() {
    if (typeof window !== 'undefined') {
        connectionManager.start();
    }
}

export default connectionManager;
