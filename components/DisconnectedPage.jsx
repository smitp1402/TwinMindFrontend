import React from 'react';
import styles from '../styles/AiUi.module.css';

export default function DisconnectedPage() {
    return (
        <div className={styles.container}>
            <main className={styles.mainContent}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Server Disconnected</h1>
                    <p className={styles.subtitle}>Unable to connect to the backend server.</p>
                </div>

                <div className={styles.inputWrapper}>
                    <div style={{
                        padding: '40px 30px',
                        textAlign: 'center',
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '16px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px',
                            marginBottom: '20px',
                        }}>
                            <div style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: '#fbbf24',
                                boxShadow: '0 0 12px rgba(251, 191, 36, 0.8)',
                                animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                            }}></div>
                            <span style={{
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#ffffff',
                                letterSpacing: '0.3px',
                            }}>
                                Checking connection...
                            </span>
                        </div>

                        <p style={{
                            fontSize: '14px',
                            color: 'rgba(255, 255, 255, 0.7)',
                            margin: '8px 0',
                            lineHeight: '1.6',
                        }}>
                            Please start the backend server and wait 5 seconds.
                        </p>
                        <p style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color: 'rgba(255, 255, 255, 0.9)',
                            marginTop: '12px',
                        }}>
                            Then refresh this page to connect.
                        </p>
                    </div>
                </div>
            </main>

            <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.2);
          }
        }
      `}</style>
        </div>
    );
}
