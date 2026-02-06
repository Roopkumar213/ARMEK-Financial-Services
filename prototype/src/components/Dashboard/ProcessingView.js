import React, { useEffect, useState } from 'react';

const ProcessingView = ({ history }) => {
    // We derive visual state from the history length (simulation of progress)
    // In a real app, backend would send specific status updates.
    // Here we map the log volume to a progress % for visual calmness.

    // We do NOT show the logs.

    const [progress, setProgress] = useState(10);
    const [statusText, setStatusText] = useState("Initializing application...");

    useEffect(() => {
        // Map history events to user-friendly status
        if (!history || history.length === 0) return;

        const lastMsg = history[history.length - 1].content;

        if (lastMsg.includes("KYC")) {
            setStatusText("Verifying your identity...");
            setProgress(35);
        } else if (lastMsg.includes("Credit")) {
            setStatusText("Checking credit eligibility...");
            setProgress(60);
        } else if (lastMsg.includes("Document")) {
            setStatusText("Preparing your offer...");
            setProgress(90);
        } else if (lastMsg.includes("Sanction Generated")) {
            setStatusText("Finalizing...");
            setProgress(100);
        } else {
            // Generic drift
            setProgress(prev => Math.min(prev + 5, 95));
        }

    }, [history]);

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.iconWrapper}>
                    <div style={styles.spinner} />
                </div>

                <h2 style={styles.title}>{statusText}</h2>
                <p style={styles.subtext}>This is a secure check. Please do not close your browser.</p>

                {/* Progress Bar */}
                <div style={styles.progressContainer}>
                    <div style={{ ...styles.progressBar, width: `${progress}%` }} />
                </div>

                <div style={styles.securityNote}>
                    🔒 256-bit Encrypted Connection
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        padding: '60px 20px', minHeight: '60vh'
    },
    card: {
        background: 'white',
        borderRadius: 'var(--radius-card)',
        padding: 48,
        width: '100%', maxWidth: 480,
        textAlign: 'center',
        boxShadow: 'var(--shadow-float)',
        border: '1px solid var(--border-subtle)'
    },
    iconWrapper: {
        marginBottom: 32,
        display: 'flex', justifyContent: 'center'
    },
    spinner: {
        width: 48, height: 48,
        border: '4px solid var(--bg-subtle)',
        borderTop: '4px solid var(--brand-highlight)',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
    },
    title: {
        fontSize: 20, fontWeight: 600, color: 'var(--text-primary)',
        marginBottom: 8
    },
    subtext: {
        fontSize: 14, color: 'var(--text-secondary)',
        marginBottom: 32
    },
    progressContainer: {
        height: 6, width: '100%', background: 'var(--bg-subtle)',
        borderRadius: 4, overflow: 'hidden', marginBottom: 24
    },
    progressBar: {
        height: '100%', background: 'var(--brand-highlight)',
        transition: 'width 0.5s ease'
    },
    securityNote: {
        fontSize: 12, color: 'var(--text-tertiary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        fontWeight: 500
    }
};

// Add standard spinner animation if missing
if (!document.getElementById('spin-style')) {
    const style = document.createElement('style');
    style.id = 'spin-style';
    style.textContent = `
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    `;
    document.head.appendChild(style);
}

export default ProcessingView;
