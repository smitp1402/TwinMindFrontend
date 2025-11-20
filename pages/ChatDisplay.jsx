import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import styles from '../styles/AiUi.module.css';
import ConnectionStatus from '../components/ConnectionStatus';
import DisconnectedPage from '../components/DisconnectedPage';
import { initializeConnectionManager } from '../utils/connectionManager';
import connectionManager from '../utils/connectionManager';
import { uploadService } from '../utils/uploadService';

export default function ChatDisplay() {
    const [query, setQuery] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef(null);

    // Initialize connection manager on component mount
    useEffect(() => {
        initializeConnectionManager();

        // Subscribe to connection status changes
        const unsubscribe = connectionManager.subscribe((connected) => {
            setIsConnected(connected);
        });

        return unsubscribe;
    }, []);

    const handleSend = async () => {
        if (!query.trim() && selectedFiles.length === 0) return;

        setIsUploading(true);
        try {
            // 1. Upload files if any
            let uploadedFiles = [];
            if (selectedFiles.length > 0) {
                console.log('Uploading files...');
                // Note: This will fail if backend is not running/endpoint doesn't exist
                // For demo purposes, we'll simulate success if fetch fails
                try {
                    const userId = 1; // Hardcoded for now, replace with actual user ID from context/auth
                    uploadedFiles = await uploadService.uploadFiles(selectedFiles, userId);
                    console.log('Files uploaded successfully:', uploadedFiles);
                } catch (error) {
                    console.warn('Backend upload failed (expected if no backend), simulating success for demo:', error);
                    uploadedFiles = selectedFiles.map(f => ({ name: f.name, status: 'simulated_upload' }));
                }
            }

            // 2. Send message with file references
            console.log('Sending message:', {
                text: query,
                files: uploadedFiles
            });

            // Reset state
            setQuery('');
            setSelectedFiles([]);
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) {
            setSelectedFiles(prev => [...prev, ...files]);
        }
        // Reset input so same file can be selected again
        e.target.value = '';
    };

    const removeFile = (index) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Show disconnected page when backend is offline
    if (!isConnected) {
        return (
            <>
                <Head>
                    <title>TwinMind AI - Disconnected</title>
                    <meta name="description" content="Advanced AI Interface" />
                </Head>
                <DisconnectedPage />
            </>
        );
    }

    // Show main page when connected
    return (
        <div className={styles.container}>
            <Head>
                <title>TwinMind AI</title>
                <meta name="description" content="Advanced AI Interface" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
                {/* eslint-disable-next-line @next/next/no-page-custom-font */}
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
            </Head>

            <ConnectionStatus />

            <main className={styles.mainContent}>
                <div className={styles.header}>
                    <h1 className={styles.title}>How can I help you?</h1>
                    <p className={styles.subtitle}>Ask anything, upload docs, or speak your mind.</p>
                </div>

                <div className={styles.inputWrapper}>
                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.txt,.mp3,.wav,.m4a"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />

                    {/* Selected files display */}
                    {selectedFiles.length > 0 && (
                        <div className={styles.filesPreview}>
                            {selectedFiles.map((file, index) => (
                                <div key={index} className={styles.fileChip}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                                        <polyline points="14 2 14 8 20 8"></polyline>
                                    </svg>
                                    <span className={styles.fileName}>{file.name}</span>
                                    <span className={styles.fileSize}>({(file.size / 1024).toFixed(1)} KB)</span>
                                    <button
                                        className={styles.removeFile}
                                        onClick={() => removeFile(index)}
                                        title="Remove file"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <textarea
                        className={styles.textArea}
                        placeholder="Type your query here..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        style={{ height: 'auto', minHeight: '60px' }}
                        onInput={(e) => {
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                    />

                    <div className={styles.controls}>
                        <div className={styles.actionButtons}>
                            <button
                                className={styles.iconButton}
                                title="Upload Document"
                                onClick={handleFileClick}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                </svg>
                            </button>
                            <button className={styles.iconButton} title="Voice Input">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                                    <line x1="12" y1="19" x2="12" y2="23"></line>
                                    <line x1="8" y1="23" x2="16" y2="23"></line>
                                </svg>
                            </button>
                        </div>

                        <button
                            className={styles.sendButton}
                            onClick={handleSend}
                            disabled={isUploading}
                            style={{ opacity: isUploading ? 0.7 : 1, cursor: isUploading ? 'not-allowed' : 'pointer' }}
                        >
                            <span>{isUploading ? 'Sending...' : 'Send'}</span>
                            {!isUploading && (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                                </svg>
                            )}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
