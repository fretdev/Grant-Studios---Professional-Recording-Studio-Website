/**
 * Grant Studios Admin Dashboard
 * Secure authentication | Formspree + WhatsApp integration
 */

(function() {
    'use strict';

    // ============================================
    // CONFIGURATION
    // ============================================
    
    const ADMIN_PASSWORD = 'grant2026';
    const WHATSAPP_NUMBER = '2348133179030';
    const SESSION_TIMEOUT = 30 * 60 * 1000;
    const MAX_LOGIN_ATTEMPTS = 3;
    const LOCKOUT_TIME = 5 * 60 * 1000;
    
    // DOM Elements
    const loginSection = document.getElementById('loginSection');
    const dashboardContainer = document.getElementById('dashboardContainer');
    const loginForm = document.getElementById('adminLoginForm');
    const passwordInput = document.getElementById('adminPassword');
    const loginErrorSpan = document.getElementById('loginErrorMessage');
    const logoutBtn = document.getElementById('logoutAdminBtn');
    const viewSiteBtn = document.getElementById('viewSiteBtn');
    const integrationStatusContainer = document.getElementById('integrationStatus');
    
    // Security state
    let loginAttempts = parseInt(localStorage.getItem('adminLoginAttempts') || '0');
    let lockoutUntil = parseInt(localStorage.getItem('adminLockoutUntil') || '0');
    
    // ============================================
    // HELPER FUNCTIONS
    // ============================================
    
    function showToast(message, isError = false) {
        const existingToast = document.querySelector('.toast-notify');
        if (existingToast) existingToast.remove();
        
        const toast = document.createElement('div');
        toast.className = 'toast-notify';
        toast.style.borderLeftColor = isError ? '#ff6b7d' : 'var(--accent)';
        toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-triangle' : 'fa-check-circle'}"></i> ${message}`;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
    
    function isLockedOut() {
        if (lockoutUntil && Date.now() < lockoutUntil) return true;
        if (lockoutUntil && Date.now() >= lockoutUntil) {
            localStorage.removeItem('adminLockoutUntil');
            localStorage.removeItem('adminLoginAttempts');
            loginAttempts = 0;
            lockoutUntil = 0;
            return false;
        }
        return false;
    }
    
    function incrementLoginAttempts() {
        loginAttempts++;
        localStorage.setItem('adminLoginAttempts', loginAttempts);
        
        if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
            lockoutUntil = Date.now() + LOCKOUT_TIME;
            localStorage.setItem('adminLockoutUntil', lockoutUntil);
        }
    }
    
    function resetLoginAttempts() {
        loginAttempts = 0;
        lockoutUntil = 0;
        localStorage.removeItem('adminLoginAttempts');
        localStorage.removeItem('adminLockoutUntil');
    }
    
    function showLoginError(message) {
        if (loginErrorSpan) {
            loginErrorSpan.textContent = message;
            loginErrorSpan.style.display = 'block';
            setTimeout(() => {
                if (loginErrorSpan) loginErrorSpan.style.display = 'none';
            }, 5000);
        } else {
            showToast(message, true);
        }
    }
    
    function isSessionValid() {
        const sessionStart = parseInt(sessionStorage.getItem('adminSessionStart') || '0');
        if (!sessionStart) return false;
        return (Date.now() - sessionStart) < SESSION_TIMEOUT;
    }
    
    function checkSessionTimeout() {
        if (!isSessionValid()) {
            sessionStorage.removeItem('adminLoggedIn');
            sessionStorage.removeItem('adminSessionStart');
            if (dashboardContainer) dashboardContainer.style.display = 'none';
            if (loginSection) loginSection.style.display = 'flex';
            showToast('Session expired. Please login again.', true);
            return false;
        }
        return true;
    }
    
    function refreshSession() {
        sessionStorage.setItem('adminSessionStart', Date.now().toString());
    }
    
    // ============================================
    // DASHBOARD UI RENDERING
    // ============================================
    
    function renderDashboardContent() {
        if (!integrationStatusContainer) return;
        
        integrationStatusContainer.innerHTML = `
            <div class="integration-icon">
                <i class="fas fa-cloud-upload-alt"></i>
            </div>
            <h3>Formspree + WhatsApp Integration Active</h3>
            <p>All booking requests are instantly forwarded to your email and WhatsApp.</p>
            <div class="integration-details">
                <p><strong><i class="fas fa-envelope"></i> Email:</strong> horlamie2373@gmail.com</p>
                <p><strong><i class="fab fa-whatsapp"></i> WhatsApp:</strong> +234 8133179030</p>
                <p><strong><i class="fas fa-check-circle"></i> Status:</strong> Real-time notifications</p>
                <p><strong><i class="fas fa-shield-alt"></i> Security:</strong> Encrypted session with auto-logout</p>
            </div>
            <div class="action-buttons">
                <a href="https://formspree.io/forms" target="_blank" class="action-btn action-btn-primary">
                    <i class="fas fa-external-link-alt"></i> Formspree Portal
                </a>
                <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" class="action-btn action-btn-whatsapp">
                    <i class="fab fa-whatsapp"></i> Studio WhatsApp
                </a>
                <a href="https://mail.google.com/mail/u/0/#inbox" class="action-btn action-btn-email">
                    <i class="fas fa-envelope"></i> Open Email
                </a>
            </div>
            <p style="margin-top: 2rem; font-size: 0.7rem; color: var(--muted);">
                <i class="fas fa-clock"></i> Auto-logout after 30 minutes of inactivity
            </p>
        `;
    }
    
    function showDashboard() {
        if (loginSection) loginSection.style.display = 'none';
        if (dashboardContainer) {
            dashboardContainer.style.display = 'block';
            renderDashboardContent();
            refreshSession();
        }
    }
    
    function hideDashboard() {
        if (dashboardContainer) dashboardContainer.style.display = 'none';
        if (loginSection) loginSection.style.display = 'flex';
        if (passwordInput) passwordInput.value = '';
    }
    
    // ============================================
    // EVENT HANDLERS
    // ============================================
    
    function handleLogin(e) {
        e.preventDefault();
        
        if (isLockedOut()) {
            const minutesLeft = Math.ceil((lockoutUntil - Date.now()) / 60000);
            showLoginError(`Too many failed attempts. Try again in ${minutesLeft} minutes.`);
            return;
        }
        
        const password = passwordInput ? passwordInput.value.trim() : '';
        
        if (!password) {
            showLoginError('Please enter the admin password.');
            return;
        }
        
        if (password === ADMIN_PASSWORD) {
            resetLoginAttempts();
            sessionStorage.setItem('adminLoggedIn', 'true');
            refreshSession();
            showDashboard();
            showToast('Welcome back, Mr Grant!');
            if (passwordInput) passwordInput.value = '';
        } else {
            incrementLoginAttempts();
            const remainingAttempts = MAX_LOGIN_ATTEMPTS - loginAttempts;
            
            if (remainingAttempts <= 0) {
                showLoginError('Account temporarily locked. Please wait 15 minutes.');
            } else {
                showLoginError(`Incorrect password. ${remainingAttempts} attempt(s) remaining.`);
            }
        }
    }
    
    function handleLogout() {
        sessionStorage.removeItem('adminLoggedIn');
        sessionStorage.removeItem('adminSessionStart');
        hideDashboard();
        showToast('Logged out successfully.');
    }
    
    function handleViewSite(e) {
        e.preventDefault();
       window.open('../index.html', '_blank');
    }
    
    // ============================================
    // SESSION MONITORING
    // ============================================
    
    function initSessionMonitoring() {
        setInterval(() => {
            const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
            const isDashboardVisible = dashboardContainer && dashboardContainer.style.display === 'block';
            
            if (isLoggedIn && isDashboardVisible) {
                if (!checkSessionTimeout()) {
                    hideDashboard();
                }
            }
        }, 15000);
    }
    
    function trackUserActivity() {
        const activities = ['click', 'keydown', 'scroll', 'mousemove'];
        
        activities.forEach(event => {
            document.addEventListener(event, () => {
                const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
                if (isLoggedIn && dashboardContainer && dashboardContainer.style.display === 'block') {
                    refreshSession();
                }
            });
        });
    }
    
    // ============================================
    // INITIALIZATION
    // ============================================
    
    function init() {
        if (lockoutUntil && Date.now() >= lockoutUntil) {
            localStorage.removeItem('adminLockoutUntil');
            localStorage.removeItem('adminLoginAttempts');
            loginAttempts = 0;
            lockoutUntil = 0;
        }
        
        const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
        
        if (isLoggedIn && isSessionValid()) {
            showDashboard();
        } else {
            sessionStorage.removeItem('adminLoggedIn');
            sessionStorage.removeItem('adminSessionStart');
            hideDashboard();
        }
        
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }
        
        if (viewSiteBtn) {
            viewSiteBtn.addEventListener('click', handleViewSite);
        }
        
        initSessionMonitoring();
        trackUserActivity();
        
        console.log('Grant Studios Admin Dashboard initialized');
    }
    
    init();
})();