import React, { useState, useEffect } from 'react';

const LoanWizard = ({ onComplete }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        amount: '', tenure: '',
        income: '', pan: '',
    });

    const handleNext = () => {
        if (step < 3) setStep(step + 1);
    };

    const handleSubmit = () => {
        setStep(3); // Moving to processing
        onComplete(formData); // Trigger backend orchestration
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {/* Progress Bar */}
                <div style={styles.progressTrack}>
                    <div style={{ ...styles.progressBar, width: `${(step / 3) * 100}%` }} />
                </div>

                <div style={styles.content}>
                    {step === 1 && (
                        <StepAmount
                            data={formData}
                            onChange={setFormData}
                            onNext={handleNext}
                        />
                    )}
                    {step === 2 && (
                        <StepProfile
                            data={formData}
                            onChange={setFormData}
                            onNext={handleSubmit}
                        />
                    )}
                    {step === 3 && (
                        <StepProcessing />
                    )}
                </div>
            </div>
        </div>
    );
};

const StepAmount = ({ data, onChange, onNext }) => {
    const valid = data.amount && data.tenure;
    return (
        <div style={styles.stepContainer}>
            <h2 style={styles.h2}>How much do you need?</h2>
            <p style={styles.p}>We offer loans from ₹10,000 to ₹5,00,000.</p>

            <div style={styles.field}>
                <label style={styles.label}>Loan Amount (₹)</label>
                <input
                    style={styles.inputHuge} type="number"
                    value={data.amount} placeholder="50000"
                    onChange={e => onChange({ ...data, amount: e.target.value })}
                    autoFocus
                />
            </div>

            <div style={styles.field}>
                <label style={styles.label}>Tenure (Months)</label>
                <select
                    style={styles.select}
                    value={data.tenure}
                    onChange={e => onChange({ ...data, tenure: e.target.value })}
                >
                    <option value="">Select tenure</option>
                    <option value="6">6 Months</option>
                    <option value="12">12 Months</option>
                    <option value="24">24 Months</option>
                    <option value="36">36 Months</option>
                </select>
            </div>

            <button type="button" style={valid ? styles.btnPrimary : styles.btnDisabled} onClick={valid ? onNext : null}>
                Continue
            </button>
        </div>
    )
};

const StepProfile = ({ data, onChange, onNext }) => {
    const valid = data.income && data.pan && data.pan.length === 10;
    return (
        <div style={styles.stepContainer}>
            <h2 style={styles.h2}>Tell us about yourself</h2>
            <p style={styles.p}>We need a few details to verify your eligibility.</p>

            <div style={styles.field}>
                <label style={styles.label}>Monthly Income (₹)</label>
                <input
                    style={styles.input} type="number"
                    value={data.income} placeholder="e.g. 85000"
                    onChange={e => onChange({ ...data, income: e.target.value })}
                />
            </div>

            <div style={styles.field}>
                <label style={styles.label}>PAN Number</label>
                <input
                    style={styles.input}
                    value={data.pan} placeholder="ABCDE1234F"
                    maxLength={10}
                    onChange={e => onChange({ ...data, pan: e.target.value.toUpperCase() })}
                />
            </div>

            <button type="button" style={valid ? styles.btnPrimary : styles.btnDisabled} onClick={valid ? onNext : null}>
                Submit Application
            </button>
        </div>
    )
};

const StepProcessing = () => {
    // This is purely visual. The parent component handles the actual backend state & transition.
    return (
        <div style={styles.processingContainer}>
            <div style={styles.loaderPulse} />
            <h3 style={styles.procTitle}>Verifying your details...</h3>
            <p style={styles.procSub}>This usually takes less than a minute. Please do not close this window.</p>

            <div style={styles.checks}>
                <CheckItem label="Checking eligibility" delay="0s" />
                <CheckItem label="Verifying credit history" delay="3s" />
                <CheckItem label="Calculating best offer" delay="6s" />
            </div>
        </div>
    )
};

const CheckItem = ({ label, delay }) => (
    <div style={{ ...styles.checkItem, animationDelay: delay }}>
        <span style={{ color: '#2563EB' }}>✓</span> {label}
    </div>
);


const styles = {
    container: {
        display: 'flex', justifyContent: 'center', paddingTop: 60, paddingBottom: 60,
    },
    card: {
        width: '100%', maxWidth: 640,
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-float)',
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)'
    },
    progressTrack: {
        height: 4, background: 'var(--bg-subtle)',
    },
    progressBar: {
        height: '100%', background: 'var(--brand-highlight)', transition: 'width 0.4s ease',
    },
    content: {
        padding: '48px 40px',
    },
    stepContainer: {
        display: 'flex', flexDirection: 'column', gap: 32,
    },
    h2: { fontSize: 32, fontWeight: 700, margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' },
    p: { fontSize: 18, color: 'var(--text-secondary)', margin: '-8px 0 0 0', lineHeight: 1.5 },

    field: { display: 'flex', flexDirection: 'column', gap: 12 },
    label: { fontSize: 13, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' },

    input: {
        padding: '16px 20px', borderRadius: 'var(--radius-btn)',
        border: '1px solid var(--border-subtle)',
        fontSize: 18, outline: 'none', color: 'var(--text-primary)',
        transition: 'all 0.2s',
        backgroundColor: 'var(--bg-page)'
    },
    inputHuge: {
        padding: '20px 24px', borderRadius: 'var(--radius-btn)',
        border: '1px solid var(--border-subtle)',
        fontSize: 40, fontWeight: 700, outline: 'none', color: 'var(--brand-primary)',
        backgroundColor: 'var(--bg-page)',
        letterSpacing: '-0.02em'
    },
    select: {
        padding: '16px 20px', borderRadius: 'var(--radius-btn)',
        border: '1px solid var(--border-subtle)',
        fontSize: 18, outline: 'none', background: 'var(--bg-page)', color: 'var(--text-primary)',
        cursor: 'pointer'
    },

    btnPrimary: {
        padding: '20px', borderRadius: 'var(--radius-btn)', border: 'none',
        background: 'var(--brand-primary)', color: 'white',
        fontSize: 18, fontWeight: 600, cursor: 'pointer', marginTop: 24,
        boxShadow: 'var(--shadow-glow)', transition: 'transform 0.1s'
    },
    btnDisabled: {
        padding: '20px', borderRadius: 'var(--radius-btn)', border: 'none',
        background: 'var(--bg-subtle)', color: 'var(--text-tertiary)',
        fontSize: 18, fontWeight: 600, cursor: 'not-allowed', marginTop: 24
    },

    processingContainer: { textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0' },
    loaderPulse: { width: 80, height: 80, borderRadius: '50%', background: 'var(--brand-light)', animation: 'pulse 2s infinite', marginBottom: 32 },
    procTitle: { fontSize: 24, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' },
    procSub: { fontSize: 16, color: 'var(--text-secondary)', marginBottom: 40 },
    checks: { display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' },
    checkItem: { display: 'flex', gap: 12, fontSize: 16, color: 'var(--text-secondary)', opacity: 0, animation: 'fadeIn 0.5s forwards', alignItems: 'center' },
};

/* --- Global animations required in index.css for full effect, adding backup styles here --- */
document.head.insertAdjacentHTML("beforeend", `<style>
@keyframes pulse { 0% { transform: scale(0.95); opacity: 0.5; } 50% { transform: scale(1.05); opacity: 0.8; } 100% { transform: scale(0.95); opacity: 0.5; } }
@keyframes fadeIn { to { opacity: 1; } }
</style>`)

export default LoanWizard;
