import React from 'react';

// Helper to clean up system messages
const formatFeedItem = (msg) => {
    if (msg.role === 'user') return msg;

    let content = msg.content;

    // Hide Internal Logic
    if (content.includes("Agent Action:") || content.includes("Autopilot")) return null;

    // Map Technical Success Messages to User Friendly Text
    if (content.includes("KYCAgent Success")) return { ...msg, content: "✅ Identity Verified Successfully" };
    if (content.includes("CreditBureauAgent Success")) return { ...msg, content: "✅ Credit Check Passed" };
    if (content.includes("DocumentAgent Success")) return { ...msg, content: "✅ Sanction Letter Generated" };
    if (content.includes("EligibilityAgent Success")) return { ...msg, content: "✅ Eligibility Confirmed" };

    return msg;
};

const DashboardPanel = ({ sessionState, sessionId, rejectionReason, sanctionUrl, onRestart, history, onSendMessage }) => {
    const profile = sessionState?.profile || {};
    const status = rejectionReason ? 'Attention Needed' : (sanctionUrl ? 'Approved' : 'Application in Review');
    const subtext = rejectionReason ? 'We cannot proceed with your application at this time.' : (sanctionUrl ? 'Congratulations! Your loan offer is ready.' : 'We are verifying your details. This usually takes less than 2 minutes.');

    // Filter and format history
    const visibleHistory = (history || [])
        .map(formatFeedItem)
        .filter(Boolean)
        .slice(-6);

    return (
        <div style={styles.container}>
            {/* 1. Hero Status */}
            <div style={styles.heroCard}>
                <div style={styles.statusIcon}>
                    {rejectionReason ? '⚠️' : (sanctionUrl ? '🎉' : '⏳')}
                </div>
                <div style={styles.heroContent}>
                    <h1 style={styles.heroTitle}>{status}</h1>
                    <p style={styles.heroSub}>{subtext}</p>
                </div>
            </div>

            {/* 2. Applicant Snapshot (Readable) */}
            <h3 style={styles.sectionTitle}>Your Details</h3>
            <div style={styles.grid}>
                <InfoCard label="Annual Income" value={profile.monthly_income ? `₹${(Number(profile.monthly_income) * 12).toLocaleString()}` : '---'} />
                <InfoCard label="Loan Amount" value={profile.loan_amount ? `₹${Number(profile.loan_amount).toLocaleString()}` : '---'} />
                <InfoCard label="Monthly EMI" value={profile.existing_emi ? `₹${Number(profile.existing_emi).toLocaleString()}` : '---'} />
                <InfoCard label="Tenure" value={profile.tenure_months ? `${profile.tenure_months} months` : '---'} />
            </div>

            {/* 3. Live System Feed (Transparent AI) */}
            <div style={styles.progressCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h3 style={styles.sectionTitleNoMargin}>Live Application Feed</h3>
                    <div style={styles.liveBadge}>SECURE CONNECTION</div>
                </div>

                <div style={styles.chatWindow}>
                    {/* Render History */}
                    {visibleHistory.map((msg, i) => (
                        <div key={i} style={{
                            ...styles.chatRow,
                            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                        }}>
                            <div style={{
                                ...styles.chatBubble,
                                background: msg.role === 'user' ? '#3B82F6' : '#F8FAFC', // Brand Blue for User
                                color: msg.role === 'user' ? 'white' : '#1E293B',
                                border: msg.role === 'user' ? 'none' : '1px solid #E2E8F0',
                                boxShadow: msg.role === 'user' ? '0 2px 4px rgba(59, 130, 246, 0.3)' : 'none'
                            }}>
                                {msg.role !== 'user' && <span style={styles.botLabel}>ROVEXA: </span>}
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {visibleHistory.length === 0 && (
                        <div style={styles.emptyState}>Initializing secure agents...</div>
                    )}
                </div>

                {/* Interactive Chat Input */}
                <div style={styles.inputRow}>
                    <input
                        style={styles.input}
                        placeholder="Type a message..."
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                onSendMessage(e.target.value);
                                e.target.value = '';
                            }
                        }}
                    />
                    <button style={styles.sendBtn} onClick={(e) => {
                        const input = e.target.previousSibling;
                        onSendMessage(input.value);
                        input.value = '';
                    }}>Send</button>
                </div>
            </div>

            {rejectionReason && (
                <div style={styles.actionRow}>
                    <button onClick={onRestart} style={styles.btnSecondary}>Start New Application</button>
                    <div style={styles.helpText}>Need help? Contact support@rovexa.com</div>
                </div>
            )}

            {sanctionUrl && (
                <div style={styles.actionRow}>
                    <a href={sanctionUrl} target="_blank" rel="noreferrer" style={styles.btnPrimary}>View Loan Offer</a>
                </div>
            )}
        </div>
    );
};

/* --- Components --- */
const InfoCard = ({ label, value }) => (
    <div style={styles.infoCard}>
        <div style={styles.infoLabel}>{label}</div>
        <div style={styles.infoValue}>{value}</div>
    </div>
);

/* --- Styles --- */
const styles = {
    container: {
        display: 'flex', flexDirection: 'column', gap: 32,
    },
    heroCard: {
        background: 'white',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '32px',
        display: 'flex', alignItems: 'center', gap: 24,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
    },
    statusIcon: {
        width: 56, height: 56, borderRadius: '50%', background: '#F8FAFC',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
        border: '1px solid #E2E8F0'
    },
    heroContent: {
        display: 'flex', flexDirection: 'column', gap: 4,
    },
    heroTitle: {
        fontSize: 24, fontWeight: 700, color: '#0F172A', margin: 0
    },
    heroSub: {
        fontSize: 16, color: '#64748B', margin: 0
    },
    sectionTitle: {
        fontSize: 18, fontWeight: 600, color: '#334155', margin: 0
    },
    sectionTitleNoMargin: {
        fontSize: 18, fontWeight: 600, color: '#0F172A', margin: 0
    },
    grid: {
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16,
    },
    infoCard: {
        background: 'white',
        border: '1px solid #E2E8F0',
        borderRadius: 12,
        padding: '20px',
        display: 'flex', flexDirection: 'column', gap: 8,
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
    },
    infoLabel: {
        fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em'
    },
    infoValue: {
        fontSize: 18, fontWeight: 700, color: '#0F172A',
    },
    progressCard: {
        background: 'white',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '32px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)',
    },
    liveBadge: {
        background: '#ECFDF5', color: '#059669', fontSize: 11, fontWeight: 700,
        padding: '6px 10px', borderRadius: 999, letterSpacing: '0.05em', border: '1px solid #D1FAE5'
    },
    chatWindow: {
        background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0',
        height: 320, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14,
        backgroundImage: 'linear-gradient(#f1f5f9 1px, transparent 1px), linear-gradient(90deg, #f1f5f9 1px, transparent 1px)',
        backgroundSize: '20px 20px'
    },
    chatRow: {
        display: 'flex', width: '100%',
    },
    chatBubble: {
        maxWidth: '85%', padding: '12px 16px', borderRadius: 12, fontSize: 14, lineHeight: 1.6,
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
    },
    botLabel: {
        fontWeight: 700, fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4
    },
    emptyState: {
        textAlign: 'center', color: '#94A3B8', marginTop: 100, fontSize: 14, fontWeight: 500
    },
    inputRow: {
        display: 'flex', gap: 12, marginTop: 20
    },
    input: {
        flex: 1, padding: '14px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 14, outline: 'none',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', transition: 'all 0.2s',
        ':focus': { borderColor: '#3B82F6', boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)' }
    },
    sendBtn: {
        background: '#0F172A', color: 'white', padding: '0 24px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 600,
        boxShadow: '0 4px 6px -1px rgba(15, 23, 42, 0.5)'
    },
    actionRow: {
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, marginTop: 16,
    },
    btnPrimary: {
        background: '#2563EB', color: 'white',
        padding: '16px 48px', borderRadius: 12,
        fontSize: 16, fontWeight: 700, textDecoration: 'none',
        boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
        transition: 'transform 0.2s',
        display: 'inline-block'
    },
    btnSecondary: {
        background: 'white', color: '#0F172A', border: '1px solid #E2E8F0',
        padding: '12px 32px', borderRadius: 10,
        fontSize: 14, fontWeight: 600, cursor: 'pointer',
        boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
    },
    helpText: {
        fontSize: 13, color: '#94A3B8',
    },
};

export default DashboardPanel;
