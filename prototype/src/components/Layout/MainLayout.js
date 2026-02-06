import React from 'react';

const DashboardLayout = ({ children, user, onLogout }) => {
    return (
        <div style={styles.appContainer}>
            {/* App Header */}
            <header style={styles.header}>
                <div style={styles.headerContent}>
                    <div style={styles.brand}>
                        <div style={styles.logoMark}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                            </svg>
                        </div>
                        <span style={styles.brandName}>ROVEXA</span>
                    </div>

                    <div style={styles.userControls}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginRight: 8 }}>
                            <span style={styles.userName}>{user?.name || 'Guest User'}</span>
                            <span style={styles.userEmail}>{user?.email || 'guest@rovexa.com'}</span>
                        </div>
                        <div style={styles.avatar}>{user?.name?.charAt(0) || 'G'}</div>
                        <button onClick={onLogout} style={styles.logoutLink}>Sign Out</button>
                    </div>
                </div>
            </header>

            {/* Content Area */}
            <main style={styles.main}>
                {children}
            </main>

            {/* Footer */}
            <footer style={styles.footer}>
                <div style={styles.footerContent}>
                    <span>&copy; 2026 ROVEXA Financial Technologies. All rights reserved.</span>
                    <div style={styles.footerLinks}>
                        <span>Privacy Policy</span>
                        <span>Terms of Service</span>
                        <span>Security Center</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const styles = {
    appContainer: {
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        background: '#0F172A', // Darker, premium background
        fontFamily: "'Inter', sans-serif"
    },
    header: {
        height: 72,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #E2E8F0',
        position: 'sticky', top: 0, zIndex: 50,
    },
    headerContent: {
        maxWidth: 1200, margin: '0 auto',
        height: '100%', padding: '0 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    },
    brand: {
        display: 'flex', alignItems: 'center', gap: 12,
    },
    logoMark: {
        width: 36, height: 36, borderRadius: 8, background: '#0F172A',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
    },
    brandName: {
        fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em'
    },
    userControls: {
        display: 'flex', alignItems: 'center', gap: 16,
    },
    userName: {
        fontSize: 14, color: '#0F172A', fontWeight: 600, lineHeight: 1.2
    },
    userEmail: {
        fontSize: 12, color: '#64748B', fontWeight: 400,
    },
    logoutLink: {
        background: 'none', border: 'none', color: '#94A3B8', fontSize: 13, cursor: 'pointer',
        padding: '4px 8px', borderRadius: 4, transition: 'all 0.2s',
        ':hover': { color: '#EF4444' }
    },
    avatar: {
        width: 40, height: 40, borderRadius: '50%', background: '#F1F5F9', color: '#0F172A',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16,
        border: '2px solid #FFFFFF', boxShadow: '0 0 0 2px #E2E8F0'
    },
    main: {
        flex: 1,
        width: '100%', maxWidth: 1200, margin: '0 auto',
        padding: '40px 32px',
    },
    footer: {
        borderTop: '1px solid #1E293B',
        background: '#0F172A',
        padding: '40px 0',
    },
    footerContent: {
        maxWidth: 1200, margin: '0 auto', padding: '0 32px',
        display: 'flex', justifyContent: 'space-between', color: '#94A3B8', fontSize: 13,
    },
    footerLinks: {
        display: 'flex', gap: 32,
    }
};

export default DashboardLayout;
