import React from 'react';
import { API_BASE_URL } from '../../config';

const DecisionScreen = ({ sessionState, onRestart, history, onSendMessage }) => {
    const profile = sessionState?.profile || {};
    const rejectionReason = sessionState?.rejection_reason;
    const sanctionUrl = sessionState?.sanction_url ? `${API_BASE_URL}${sessionState.sanction_url}` : null;

    // Formatting currency
    const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

    // Filter History: Only show Q&A messages (exclude internal logic)
    const chatHistory = history ? history.filter(h =>
        !h.content.includes("Start Application") &&
        !h.content.includes("KYCAgent") &&
        !h.content.includes("Agent Action")
    ) : [];

    if (rejectionReason) {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.iconFail}>✕</div>
                    <h1 style={styles.title}>Application Update</h1>
                    <p style={styles.message}>
                        Thank you for your interest. Unfortunately, we cannot approve your loan application at this time based on the details provided.
                    </p>
                    <div style={styles.reasonBox}>
                        <span style={styles.reasonLabel}>Reason Code:</span>
                        <span style={styles.reasonText}>{rejectionReason}</span>
                    </div>

                    <button onClick={onRestart} style={styles.btnSecondary}>Return to Dashboard</button>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.cardSuccess}>
                <div style={styles.header}>
                    <div style={styles.badgeSuccess}>APPROVED</div>
                    <h1 style={styles.titleSuccess}>Your Loan is Ready</h1>
                    <p style={styles.subSuccess}>
                        Congratulations, {profile.name}. Your loan has been sanctioned and is ready for disbursal.
                    </p>
                </div>

                <div style={styles.offerGrid}>
                    <div style={styles.offerItem}>
                        <div style={styles.label}>Approved Amount</div>
                        <div style={styles.valueLarge}>{formatINR(profile.loan_amount || 0)}</div>
                    </div>
                    <div style={styles.offerItem}>
                        <div style={styles.label}>Tenure</div>
                        <div style={styles.value}>{profile.tenure_months} Months</div>
                    </div>
                    <div style={styles.offerItem}>
                        <div style={styles.label}>Interest Rate</div>
                        <div style={styles.value}>12% p.a.</div>
                    </div>
                    <div style={styles.offerItem}>
                        <div style={styles.label}>Monthly EMI</div>
                        <div style={styles.value}>{formatINR(profile.existing_emi || 0)}</div>
                    </div>
                </div>

                <div style={styles.actions}>
                    {sanctionUrl ? (
                        <a href={sanctionUrl} target="_blank" rel="noreferrer" style={styles.btnPrimary}>
                            Download Sanction Letter
                        </a>
                    ) : (
                        <button style={styles.btnDisabled} disabled>Generating Letter...</button>
                    )}
                    <button onClick={onRestart} style={styles.btnLink}>Go to Dashboard</button>

                </div>
            </div>

            <div style={styles.disclaimer}>
                By accepting this offer, you agree to the Terms of Service and Privacy Policy. <br />
                This sanction is valid for 30 days.
            </div>

            {/* Q&A SECTION */}
            <div style={styles.chatSection}>
                <h3 style={styles.chatTitle}>Questions about your offer?</h3>
                <div style={styles.chatWindow}>
                    {chatHistory.map((msg, idx) => (
                        <div key={idx} style={msg.role === 'user' ? styles.msgUser : styles.msgBot}>
                            {msg.content}
                        </div>
                    ))}
                </div>
                <ChatInput onSend={onSendMessage} />
            </div>
        </div>
    );
};

const ChatInput = ({ onSend }) => {
    const [txt, setTxt] = React.useState('');
    const handleSend = () => {
        if (!txt.trim()) return;
        onSend(txt);
        setTxt('');
    };
    return (
        <div style={styles.inputRow}>
            <input
                style={styles.chatInput}
                placeholder="Ask a question..."
                value={txt} onChange={e => setTxt(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button style={styles.chatBtn} onClick={handleSend}>Send</button>
        </div>
    )
}

const styles = {
    container: {
        display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 20px', minHeight: '80vh'
    },
    card: {
        background: 'white', borderRadius: 16, padding: 40, width: '100%', maxWidth: 500,
        textAlign: 'center', boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-subtle)'
    },
    cardSuccess: {
        background: 'white', borderRadius: 24, padding: 0, width: '100%', maxWidth: 600,
        textAlign: 'center', boxShadow: 'var(--shadow-float)', border: '1px solid var(--border-subtle)',
        overflow: 'hidden'
    },
    iconFail: {
        width: 56, height: 56, borderRadius: '50%', background: 'var(--error-bg)', color: 'var(--error-text)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 24px auto',
        fontWeight: 'bold'
    },
    title: { fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 },
    message: { fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 32 },
    reasonBox: {
        background: 'var(--bg-subtle)', padding: 16, borderRadius: 8, marginBottom: 32,
        display: 'flex', flexDirection: 'column', gap: 4
    },
    reasonLabel: { fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' },
    reasonText: { fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 },

    // Success Styles
    header: {
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        padding: '48px 32px', color: 'white'
    },
    badgeSuccess: {
        background: 'rgba(255,255,255,0.15)', color: '#4ADE80', fontSize: 12, fontWeight: 700,
        padding: '6px 12px', borderRadius: 100, display: 'inline-block', marginBottom: 16,
        letterSpacing: '0.05em'
    },
    titleSuccess: { fontSize: 28, fontWeight: 700, margin: '0 0 12px 0' },
    subSuccess: { fontSize: 16, opacity: 0.8, maxWidth: 400, margin: '0 auto', lineHeight: 1.5 },

    offerGrid: {
        padding: 32, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, borderBottom: '1px solid var(--border-subtle)'
    },
    offerItem: { textAlign: 'left' },
    label: { fontSize: 13, color: 'var(--text-tertiary)', marginBottom: 4, fontWeight: 500 },
    value: { fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' },
    valueLarge: { fontSize: 24, fontWeight: 700, color: 'var(--brand-primary)' },

    actions: { padding: 32, display: 'flex', flexDirection: 'column', gap: 16 },
    btnPrimary: {
        display: 'inline-block',
        background: 'var(--brand-highlight)', color: 'white', border: 'none',
        padding: '16px 32px', borderRadius: 'var(--radius-btn)',
        fontSize: 16, fontWeight: 600, cursor: 'pointer', textDecoration: 'none',
        boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.4)'
    },
    btnDisabled: {
        background: 'var(--bg-subtle)', color: 'var(--text-tertiary)', border: 'none',
        padding: '16px 32px', borderRadius: 'var(--radius-btn)', fontSize: 16, fontWeight: 600
    },
    btnSecondary: {
        background: 'white', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)',
        padding: '14px 24px', borderRadius: 'var(--radius-btn)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
        width: '100%'
    },
    btnLink: {
        background: 'transparent', color: 'var(--text-secondary)', border: 'none',
        fontSize: 14, fontWeight: 500, cursor: 'pointer', textDecoration: 'underline'
    },
    support: { marginTop: 24, fontSize: 13, color: 'var(--text-tertiary)' },
    disclaimer: { marginTop: 32, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'center', lineHeight: 1.5, maxWidth: 400 },

    // Chat Styles
    chatSection: { marginTop: 60, width: '100%', maxWidth: 600, paddingBottom: 40 },
    chatTitle: { fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 },
    chatWindow: {
        maxHeight: 300, overflowY: 'auto', background: 'white', borderRadius: 16,
        border: '1px solid var(--border-subtle)', padding: 16, marginBottom: 16,
        display: 'flex', flexDirection: 'column', gap: 12
    },
    msgUser: { alignSelf: 'flex-end', background: 'var(--brand-light)', padding: '8px 16px', borderRadius: '12px 12px 0 12px', fontSize: 14, color: 'var(--text-primary)' },
    msgBot: { alignSelf: 'flex-start', background: 'var(--bg-subtle)', padding: '8px 16px', borderRadius: '12px 12px 12px 0', fontSize: 14, color: 'var(--text-primary)' },
    inputRow: { display: 'flex', gap: 12 },
    chatInput: { flex: 1, padding: 12, borderRadius: 12, border: '1px solid var(--border-subtle)', fontSize: 14, outline: 'none' },
    chatBtn: { padding: '12px 24px', borderRadius: 12, background: 'var(--brand-primary)', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 600 }
};

export default DecisionScreen;
