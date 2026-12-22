/* ==========================================================================
   SKY GADGETS HUB — Authentication, Account Dashboard, Forgot Password & Social
   Supports live PHP backend (/api/auth.php) + salted SHA-256 fallback for GitHub Pages
   ========================================================================== */

const SkyAuth = (() => {
  // Reads official OAuth IDs from assets/js/oauth-config.js when configured
  const OAUTH_CONFIG = Object.freeze({
    GOOGLE_CLIENT_ID: (window.SKY_OAUTH_CONFIG && window.SKY_OAUTH_CONFIG.GOOGLE_CLIENT_ID) || '',
    FACEBOOK_APP_ID: (window.SKY_OAUTH_CONFIG && window.SKY_OAUTH_CONFIG.FACEBOOK_APP_ID) || ''
  });

  function loadExternalScript(src, id) {
    return new Promise((resolve, reject) => {
      if (document.getElementById(id)) return resolve();
      const s = document.createElement('script');
      s.id = id;
      s.src = src;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  function decodeJwtPayload(jwt) {
    try {
      const part = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(decodeURIComponent(escape(atob(part))));
    } catch {
      return null;
    }
  }

  async function launchOfficialOAuth(provider) {
    if (provider === 'google' && OAUTH_CONFIG.GOOGLE_CLIENT_ID) {
      try {
        await loadExternalScript('https://accounts.google.com/gsi/client', 'sky-gis-sdk');
        if (window.google && window.google.accounts && window.google.accounts.id) {
          window.google.accounts.id.initialize({
            client_id: OAUTH_CONFIG.GOOGLE_CLIENT_ID,
            callback: async (response) => {
              const info = decodeJwtPayload(response.credential);
              if (info && info.email) {
                const res = await socialLogin({
                  provider: 'google',
                  name: info.name || info.email.split('@')[0],
                  email: info.email
                });
                if (res.success) {
                  closeModal();
                  if (typeof SkyApp !== 'undefined') SkyApp.showToast(`Signed in with Google as ${res.user.name}`);
                }
              }
            }
          });
          window.google.accounts.id.prompt();
          return true;
        }
      } catch {
        // Fall through to clean modal chooser
      }
    }

    if (provider === 'facebook' && OAUTH_CONFIG.FACEBOOK_APP_ID) {
      try {
        await loadExternalScript('https://connect.facebook.net/en_US/sdk.js', 'sky-fb-sdk');
        if (window.FB) {
          window.FB.init({ appId: OAUTH_CONFIG.FACEBOOK_APP_ID, cookie: true, xfbml: false, version: 'v19.0' });
          window.FB.login((resp) => {
            if (resp && resp.authResponse) {
              window.FB.api('/me', { fields: 'name,email' }, async (profile) => {
                if (profile && profile.name) {
                  const res = await socialLogin({
                    provider: 'facebook',
                    name: profile.name,
                    email: profile.email || `${profile.id}@facebook.skygadgets.user`
                  });
                  if (res.success) {
                    closeModal();
                    if (typeof SkyApp !== 'undefined') SkyApp.showToast(`Signed in with Facebook as ${res.user.name}`);
                  }
                }
              });
            }
          }, { scope: 'public_profile,email' });
          return true;
        }
      } catch {
        // Fall through to clean modal chooser
      }
    }
    return false;
  }

  async function triggerSocialAuth(provider) {
    const launched = await launchOfficialOAuth(provider);
    if (!launched) renderSocialView(provider);
  }

  const USERS_KEY = 'sky_users_v1';
  const SESSION_KEY = 'sky_session_v1';
  const RESETS_KEY = 'sky_resets_v1';

  const GOOGLE_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"/><path fill="#4285F4" d="M21.1 14.2c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l3.2 2.5c1.9-1.7 2.5-4.3 2.5-8z" opacity=".95"/><path fill="#FBBC05" d="M6 12c0-.7.1-1.4.4-2L3.1 7.5C2.7 8.9 2.5 10.4 2.5 12s.2 3.1.6 4.5L6.4 14c-.3-.6-.4-1.3-.4-2z"/><path fill="#34A853" d="M12 21.5c2.6 0 4.8-.9 6.4-2.3l-3.2-2.5c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.4-4L3.1 16.5C4.7 19.5 8.1 21.5 12 21.5z"/></svg>`;
  const FB_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#1877F2"/><path fill="#FFFFFF" d="M15.6 15.1l.4-2.8h-2.7v-1.8c0-.8.4-1.5 1.6-1.5h1.2V6.6s-1.1-.2-2.2-.2c-2.2 0-3.7 1.3-3.7 3.8v2.1H7.8v2.8h2.4V22c.6.1 1.2.1 1.8.1s1.2 0 1.8-.1v-6.9h1.8z"/></svg>`;
  const EYE_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;

  let pendingResetEmail = '';
  let pendingSocialProvider = 'google';

  async function hashPassword(password, salt) {
    const text = `${salt}::${password}::sky_gadgets_hub`;
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback deterministic hash for non-HTTPS file:// previews
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'f_' + (h >>> 0).toString(16);
  }

  function randomSalt() {
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.user ? parsed.user : null;
    } catch {
      return null;
    }
  }

  function saveSession(user, token, remember = true) {
    const payload = JSON.stringify({ user, token, savedAt: Date.now() });
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (remember) localStorage.setItem(SESSION_KEY, payload);
    else sessionStorage.setItem(SESSION_KEY, payload);
    updateAccountButton();
  }

  async function signOut() {
    const isPhp = await SkyAPI.detectPhpBackend();
    if (isPhp) {
      try {
        const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
        const sess = raw ? JSON.parse(raw) : null;
        await fetch('api/auth.php?action=logout', {
          method: 'POST',
          headers: sess?.token ? { Authorization: `Bearer ${sess.token}` } : {}
        });
      } catch { /* ignore */ }
    }
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    updateAccountButton();
    closeModal();
    if (window.SkyApp) SkyApp.showToast('Signed out of Sky Gadgets Hub');
  }

  async function register({ name, email, phone, password, remember = true }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();
    const cleanPhone = (phone || '').trim();
    if (cleanName.length < 2) return { success: false, message: 'Please enter your full name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { success: false, message: 'Please enter a valid email address.' };
    if (!password || password.length < 6) return { success: false, message: 'Password must be at least 6 characters.' };

    const isPhp = await SkyAPI.detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'register', name: cleanName, email: cleanEmail, phone: cleanPhone, password, remember })
        });
        const data = await res.json();
        if (data.success && data.user) saveSession(data.user, data.token, remember);
        return data;
      } catch { /* fallback below */ }
    }

    const users = getUsers();
    if (users.some(u => u.email === cleanEmail)) {
      return { success: false, message: 'An account with this email already exists. Please sign in instead.' };
    }
    const salt = randomSalt();
    const hash = await hashPassword(password, salt);
    const user = {
      id: 'USR-' + randomSalt().slice(0, 8).toUpperCase(),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      salt,
      passwordHash: hash,
      provider: 'email',
      createdAt: new Date().toISOString()
    };
    users.push(user);
    saveUsers(users);
    const pubUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, provider: 'email', createdAt: user.createdAt };
    saveSession(pubUser, 'tok_' + randomSalt(), remember);
    return { success: true, user: pubUser, message: 'Account created successfully!' };
  }

  async function login({ email, password, remember = true }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) return { success: false, message: 'Enter your email and password.' };

    const isPhp = await SkyAPI.detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', email: cleanEmail, password, remember })
        });
        const data = await res.json();
        if (data.success && data.user) saveSession(data.user, data.token, remember);
        return data;
      } catch { /* fallback below */ }
    }

    const users = getUsers();
    const user = users.find(u => u.email === cleanEmail);
    if (!user) {
      return { success: false, message: 'No account found with that email. Tap "Create one" below to sign up.' };
    }
    const attempt = await hashPassword(password, user.salt);
    if (attempt !== user.passwordHash) {
      return { success: false, message: 'Incorrect password. Try again or tap "Forgot password?" to reset it.' };
    }
    const pubUser = { id: user.id, name: user.name, email: user.email, phone: user.phone || '', provider: user.provider || 'email', createdAt: user.createdAt };
    saveSession(pubUser, 'tok_' + randomSalt(), remember);
    return { success: true, user: pubUser, message: `Welcome back, ${pubUser.name}!` };
  }

  async function requestPasswordReset(email) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    const isPhp = await SkyAPI.detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'forgot', email: cleanEmail })
        });
        return await res.json();
      } catch { /* fallback below */ }
    }

    const users = getUsers();
    const user = users.find(u => u.email === cleanEmail);
    if (!user) {
      return { success: false, message: 'No registered account found with that email. Please create an account first.' };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const resets = JSON.parse(localStorage.getItem(RESETS_KEY) || '{}');
    resets[cleanEmail] = { code, expiresAt: Date.now() + 15 * 60 * 1000 };
    localStorage.setItem(RESETS_KEY, JSON.stringify(resets));

    return {
      success: true,
      devCode: code,
      message: 'Verification code generated! Enter the 6-digit code below within 15 minutes to reset your password.'
    };
  }

  async function confirmPasswordReset({ email, code, newPassword }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanCode = (code || '').trim();
    if (!cleanEmail || cleanCode.length !== 6) {
      return { success: false, message: 'Please enter the exact 6-digit verification code.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters.' };
    }

    const isPhp = await SkyAPI.detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset', email: cleanEmail, code: cleanCode, newPassword })
        });
        return await res.json();
      } catch { /* fallback below */ }
    }

    const resets = JSON.parse(localStorage.getItem(RESETS_KEY) || '{}');
    const entry = resets[cleanEmail];
    if (!entry || Date.now() > entry.expiresAt) {
      return { success: false, message: 'This verification code has expired. Request a fresh code.' };
    }
    if (entry.code !== cleanCode) {
      return { success: false, message: 'Incorrect 6-digit verification code. Check the code and try again.' };
    }

    const users = getUsers();
    const idx = users.findIndex(u => u.email === cleanEmail);
    if (idx === -1) return { success: false, message: 'Account not found.' };

    const newSalt = randomSalt();
    users[idx].salt = newSalt;
    users[idx].passwordHash = await hashPassword(newPassword, newSalt);
    saveUsers(users);

    delete resets[cleanEmail];
    localStorage.setItem(RESETS_KEY, JSON.stringify(resets));
    return { success: true, message: 'Password reset successful! Sign in now with your new password.' };
  }

  async function socialLogin({ provider, name, email }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();
    if (cleanName.length < 2) return { success: false, message: 'Please enter your name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { success: false, message: 'Please enter a valid email address.' };

    const isPhp = await SkyAPI.detectPhpBackend();
    if (isPhp) {
      try {
        const res = await fetch('api/auth.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'social', provider, name: cleanName, email: cleanEmail })
        });
        const data = await res.json();
        if (data.success && data.user) saveSession(data.user, data.token, true);
        return data;
      } catch { /* fallback below */ }
    }

    const users = getUsers();
    let user = users.find(u => u.email === cleanEmail);
    if (!user) {
      const salt = randomSalt();
      user = {
        id: 'USR-' + randomSalt().slice(0, 8).toUpperCase(),
        name: cleanName,
        email: cleanEmail,
        phone: '',
        salt,
        passwordHash: await hashPassword(randomSalt(), salt),
        provider,
        createdAt: new Date().toISOString()
      };
      users.push(user);
      saveUsers(users);
    }
    const pubUser = { id: user.id, name: user.name, email: user.email, phone: user.phone || '', provider, createdAt: user.createdAt };
    saveSession(pubUser, 'tok_' + randomSalt(), true);
    return { success: true, user: pubUser, message: `Signed in with ${provider === 'google' ? 'Google' : 'Facebook'}!` };
  }

  /* ========================================================================
     MODAL RENDERING (Matches Uploaded Reference Card Design in Sky Theme!)
     ======================================================================== */
  function ensureModalRoot() {
    let modal = document.getElementById('sky-auth-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sky-auth-modal';
      modal.className = 'modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `<div class="modal-box auth-modal-box" id="sky-auth-modal-content"></div>`;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
      document.body.appendChild(modal);
    }
    return modal;
  }

  function closeModal() {
    document.getElementById('sky-auth-modal')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openModal(view = 'signin', prefill = {}) {
    const user = getCurrentUser();
    document.body.style.overflow = 'hidden';
    if (user && (view === 'signin' || view === 'account')) {
      renderAccountView(user);
      return;
    }
    if (view === 'signup') renderSignUpView(prefill);
    else if (view === 'forgot') renderForgotView(prefill);
    else if (view === 'social') renderSocialView(prefill.provider || 'google');
    else if (view === 'legal') renderLegalView(prefill.doc || 'terms');
    else renderSignInView(prefill);
  }

  function authHeaderHtml(title, subtitle) {
    return `
      <div class="auth-modal-header">
        <div class="auth-brand-row">
          <img src="assets/images/logo-skygadgets-nav.png" alt="Sky Gadgets Hub" class="auth-modal-logo">
          <div class="auth-header-divider"></div>
          <div>
            <h2 class="auth-title">${title}</h2>
            <p class="auth-subtitle">${subtitle}</p>
          </div>
        </div>
        <button type="button" class="auth-close-btn" id="auth-close-x" aria-label="Close">✕</button>
      </div>
    `;
  }

  function bindCommonModalEvents() {
    document.getElementById('auth-close-x')?.addEventListener('click', closeModal);
    document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.togglePw);
        if (!target) return;
        target.type = target.type === 'password' ? 'text' : 'password';
        btn.classList.toggle('revealed', target.type === 'text');
      });
    });
  }

  function showAuthAlert(msg, type = 'error') {
    const el = document.getElementById('auth-alert-slot');
    if (!el) return;
    el.innerHTML = `<div class="auth-alert auth-alert-${type}">${SkyApp.escapeHtml(msg)}</div>`;
  }

  function renderSignInView(prefill = {}) {
    const modal = ensureModalRoot();
    const box = document.getElementById('sky-auth-modal-content');
    box.innerHTML = `
      ${authHeaderHtml('Welcome back', 'Sign in to your account')}
      <div class="auth-modal-body">
        <div id="auth-alert-slot">${prefill.notice ? `<div class="auth-alert auth-alert-success">${SkyApp.escapeHtml(prefill.notice)}</div>` : ''}</div>

        <form id="sky-signin-form" class="auth-form">
          <div class="auth-field">
            <label for="auth-email">EMAIL</label>
            <input id="auth-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" value="${SkyApp.escapeHtml(prefill.email || '')}">
          </div>

          <div class="auth-field">
            <label for="auth-password">PASSWORD</label>
            <div class="auth-pw-wrap">
              <input id="auth-password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••">
              <button type="button" class="auth-pw-eye" data-toggle-pw="auth-password" aria-label="Show or hide password">${EYE_SVG}</button>
            </div>
          </div>

          <div class="auth-options-row">
            <label class="auth-remember">
              <input type="checkbox" name="remember" checked>
              <span>Remember me</span>
            </label>
            <button type="button" class="auth-text-link" id="go-forgot-btn">Forgot password?</button>
          </div>

          <button type="submit" class="btn btn-primary auth-submit-btn">Sign In</button>
        </form>

        <div class="auth-divider"><span>OR CONTINUE WITH</span></div>

        <div class="auth-social-row">
          <button type="button" class="auth-social-btn" id="btn-social-google">${GOOGLE_SVG} <span>Google</span></button>
          <button type="button" class="auth-social-btn" id="btn-social-facebook">${FB_SVG} <span>Facebook</span></button>
        </div>

        <p class="auth-switch-line">
          Don't have an account? <button type="button" class="auth-text-link" id="go-signup-btn">Create one</button>
        </p>
      </div>

      <div class="auth-modal-footer">
        By continuing, you agree to our <button type="button" class="auth-legal-link" id="go-terms-btn">Terms</button> and <button type="button" class="auth-legal-link" id="go-privacy-btn">Privacy Policy</button>.
      </div>
    `;
    modal.classList.add('open');
    bindCommonModalEvents();

    document.getElementById('go-signup-btn')?.addEventListener('click', () => renderSignUpView());
    document.getElementById('go-forgot-btn')?.addEventListener('click', () => {
      const em = document.getElementById('auth-email')?.value || '';
      renderForgotView({ email: em });
    });
    document.getElementById('btn-social-google')?.addEventListener('click', () => triggerSocialAuth('google'));
    document.getElementById('btn-social-facebook')?.addEventListener('click', () => triggerSocialAuth('facebook'));
    document.getElementById('go-terms-btn')?.addEventListener('click', () => renderLegalView('terms'));
    document.getElementById('go-privacy-btn')?.addEventListener('click', () => renderLegalView('privacy'));

    document.getElementById('sky-signin-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await login({
        email: fd.get('email'),
        password: fd.get('password'),
        remember: fd.get('remember') === 'on'
      });
      if (!res.success) {
        showAuthAlert(res.message, 'error');
        return;
      }
      closeModal();
      SkyApp.showToast(`Welcome back, ${res.user.name}!`);
    });
  }

  function renderSignUpView(prefill = {}) {
    const modal = ensureModalRoot();
    const box = document.getElementById('sky-auth-modal-content');
    box.innerHTML = `
      ${authHeaderHtml('Create account', 'Join Sky Gadgets Hub today')}
      <div class="auth-modal-body">
        <div id="auth-alert-slot"></div>

        <form id="sky-signup-form" class="auth-form">
          <div class="auth-field">
            <label for="reg-name">FULL NAME</label>
            <input id="reg-name" name="name" type="text" required autocomplete="name" placeholder="e.g. Promise Amadi" value="${SkyApp.escapeHtml(prefill.name || '')}">
          </div>

          <div class="auth-field">
            <label for="reg-email">EMAIL</label>
            <input id="reg-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" value="${SkyApp.escapeHtml(prefill.email || '')}">
          </div>

          <div class="auth-field">
            <label for="reg-phone">WHATSAPP / PHONE NUMBER</label>
            <input id="reg-phone" name="phone" type="tel" autocomplete="tel" placeholder="e.g. 0812 080 6046">
          </div>

          <div class="auth-field">
            <label for="reg-password">PASSWORD (MIN 6 CHARACTERS)</label>
            <div class="auth-pw-wrap">
              <input id="reg-password" name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="Create a strong password">
              <button type="button" class="auth-pw-eye" data-toggle-pw="reg-password" aria-label="Show or hide password">${EYE_SVG}</button>
            </div>
          </div>

          <div class="auth-field">
            <label for="reg-confirm">CONFIRM PASSWORD</label>
            <div class="auth-pw-wrap">
              <input id="reg-confirm" name="confirmPassword" type="password" required minlength="6" autocomplete="new-password" placeholder="Re-enter your password">
              <button type="button" class="auth-pw-eye" data-toggle-pw="reg-confirm" aria-label="Show or hide password">${EYE_SVG}</button>
            </div>
          </div>

          <button type="submit" class="btn btn-primary auth-submit-btn">Create Account</button>
        </form>

        <div class="auth-divider"><span>OR CONTINUE WITH</span></div>

        <div class="auth-social-row">
          <button type="button" class="auth-social-btn" id="btn-social-google">${GOOGLE_SVG} <span>Google</span></button>
          <button type="button" class="auth-social-btn" id="btn-social-facebook">${FB_SVG} <span>Facebook</span></button>
        </div>

        <p class="auth-switch-line">
          Already have an account? <button type="button" class="auth-text-link" id="go-signin-btn">Sign in</button>
        </p>
      </div>

      <div class="auth-modal-footer">
        By creating an account, you agree to our <button type="button" class="auth-legal-link" id="go-terms-btn">Terms</button> and <button type="button" class="auth-legal-link" id="go-privacy-btn">Privacy Policy</button>.
      </div>
    `;
    modal.classList.add('open');
    bindCommonModalEvents();

    document.getElementById('go-signin-btn')?.addEventListener('click', () => renderSignInView());
    document.getElementById('btn-social-google')?.addEventListener('click', () => triggerSocialAuth('google'));
    document.getElementById('btn-social-facebook')?.addEventListener('click', () => triggerSocialAuth('facebook'));
    document.getElementById('go-terms-btn')?.addEventListener('click', () => renderLegalView('terms'));
    document.getElementById('go-privacy-btn')?.addEventListener('click', () => renderLegalView('privacy'));

    document.getElementById('sky-signup-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pw = fd.get('password');
      const cpw = fd.get('confirmPassword');
      if (pw !== cpw) {
        showAuthAlert('Passwords do not match. Please check and try again.', 'error');
        return;
      }
      const res = await register({
        name: fd.get('name'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        password: pw,
        remember: true
      });
      if (!res.success) {
        showAuthAlert(res.message, 'error');
        return;
      }
      closeModal();
      SkyApp.showToast(`Welcome to Sky Gadgets Hub, ${res.user.name}!`);
    });
  }

  function renderForgotView(prefill = {}) {
    const modal = ensureModalRoot();
    const box = document.getElementById('sky-auth-modal-content');
    pendingResetEmail = prefill.email || '';

    box.innerHTML = `
      ${authHeaderHtml('Reset password', 'Recover access to your account')}
      <div class="auth-modal-body">
        <div id="auth-alert-slot"></div>

        <!-- Step 1: Request 6-digit verification code -->
        <form id="sky-forgot-step1" class="auth-form">
          <p style="font-size:0.84rem;color:#475569;margin-bottom:4px;">Enter the email address registered with your Sky Gadgets Hub account to receive a 6-digit reset verification code.</p>
          <div class="auth-field">
            <label for="fp-email">REGISTERED EMAIL</label>
            <input id="fp-email" name="email" type="email" required placeholder="you@example.com" value="${SkyApp.escapeHtml(pendingResetEmail)}">
          </div>
          <button type="submit" class="btn btn-primary auth-submit-btn">Send Verification Code</button>
        </form>

        <!-- Step 2: Enter Code + New Password (revealed after Step 1) -->
        <form id="sky-forgot-step2" class="auth-form" style="display:none;">
          <div id="fp-code-banner"></div>
          <div class="auth-field">
            <label for="fp-code">6-DIGIT VERIFICATION CODE</label>
            <input id="fp-code" name="code" type="text" inputmode="numeric" maxlength="6" required placeholder="Enter 6-digit code">
          </div>
          <div class="auth-field">
            <label for="fp-new-pw">NEW PASSWORD (MIN 6 CHARACTERS)</label>
            <div class="auth-pw-wrap">
              <input id="fp-new-pw" name="newPassword" type="password" required minlength="6" placeholder="Enter new password">
              <button type="button" class="auth-pw-eye" data-toggle-pw="fp-new-pw" aria-label="Show or hide password">${EYE_SVG}</button>
            </div>
          </div>
          <div class="auth-field">
            <label for="fp-confirm-pw">CONFIRM NEW PASSWORD</label>
            <div class="auth-pw-wrap">
              <input id="fp-confirm-pw" name="confirmNewPassword" type="password" required minlength="6" placeholder="Re-enter new password">
              <button type="button" class="auth-pw-eye" data-toggle-pw="fp-confirm-pw" aria-label="Show or hide password">${EYE_SVG}</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary auth-submit-btn">Reset Password</button>
        </form>

        <p class="auth-switch-line">
          Remembered your password? <button type="button" class="auth-text-link" id="back-signin-btn">Back to Sign In</button>
        </p>
      </div>
    `;
    modal.classList.add('open');
    bindCommonModalEvents();

    document.getElementById('back-signin-btn')?.addEventListener('click', () => renderSignInView({ email: pendingResetEmail }));

    document.getElementById('sky-forgot-step1')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('fp-email').value.trim().toLowerCase();
      const res = await requestPasswordReset(email);
      if (!res.success) {
        showAuthAlert(res.message, 'error');
        return;
      }
      pendingResetEmail = email;
      document.getElementById('sky-forgot-step1').style.display = 'none';
      document.getElementById('sky-forgot-step2').style.display = 'flex';
      showAuthAlert(res.message, 'success');
      if (res.devCode) {
        document.getElementById('fp-code-banner').innerHTML = `
          <div style="background:#F0F9FF;border:1.5px dashed #0284C7;border-radius:10px;padding:12px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:#0369A1;letter-spacing:0.06em;">YOUR VERIFICATION CODE (EXPIRES IN 15 MIN)</div>
            <div style="font-size:1.55rem;font-weight:900;letter-spacing:0.22em;color:#0B132B;margin-top:3px;">${SkyApp.escapeHtml(res.devCode)}</div>
          </div>
        `;
      }
    });

    document.getElementById('sky-forgot-step2')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pw = fd.get('newPassword');
      const cpw = fd.get('confirmNewPassword');
      if (pw !== cpw) {
        showAuthAlert('New passwords do not match.', 'error');
        return;
      }
      const res = await confirmPasswordReset({
        email: pendingResetEmail,
        code: fd.get('code'),
        newPassword: pw
      });
      if (!res.success) {
        showAuthAlert(res.message, 'error');
        return;
      }
      renderSignInView({ email: pendingResetEmail, notice: res.message });
    });
  }

  function renderSocialView(provider = 'google') {
    pendingSocialProvider = provider;
    const isGoogle = provider === 'google';
    const label = isGoogle ? 'Google' : 'Facebook';
    const savedSocial = getUsers().filter(u => u.provider === provider);
    const modal = ensureModalRoot();
    const box = document.getElementById('sky-auth-modal-content');

    box.innerHTML = `
      ${authHeaderHtml(`Continue with ${label}`, `Quick sign-in via your ${label} account`)}
      <div class="auth-modal-body">
        <div id="auth-alert-slot"></div>

        <div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;margin-bottom:14px;">
          ${isGoogle ? GOOGLE_SVG : FB_SVG}
          <div style="font-size:0.82rem;color:#334155;">
            Sign in seamlessly to <strong>Sky Gadgets Hub</strong> using your ${label} identity.
          </div>
        </div>

        ${savedSocial.length ? `
          <div style="margin-bottom:14px;">
            <div style="font-size:0.7rem;font-weight:800;color:#64748B;letter-spacing:0.06em;margin-bottom:6px;">CHOOSE A SAVED ${label.toUpperCase()} ACCOUNT</div>
            ${savedSocial.map(u => `
              <button type="button" class="saved-social-account" data-s-email="${SkyApp.escapeHtml(u.email)}" data-s-name="${SkyApp.escapeHtml(u.name)}">
                <span class="account-avatar-sm">${SkyApp.escapeHtml(u.name.slice(0, 2).toUpperCase())}</span>
                <span style="text-align:left;flex:1;">
                  <strong style="display:block;font-size:0.86rem;color:#0F172A;">${SkyApp.escapeHtml(u.name)}</strong>
                  <span style="font-size:0.76rem;color:#64748B;">${SkyApp.escapeHtml(u.email)}</span>
                </span>
              </button>
            `).join('')}
          </div>
        ` : ''}

        <form id="sky-social-form" class="auth-form">
          <div class="auth-field">
            <label for="soc-name">YOUR ${label.toUpperCase()} FULL NAME</label>
            <input id="soc-name" name="name" type="text" required placeholder="e.g. Promise Amadi">
          </div>
          <div class="auth-field">
            <label for="soc-email">YOUR ${label.toUpperCase()} EMAIL</label>
            <input id="soc-email" name="email" type="email" required placeholder="${isGoogle ? 'yourname@gmail.com' : 'you@example.com'}">
          </div>
          <button type="submit" class="btn btn-primary auth-submit-btn">Continue as ${label} User</button>
        </form>

        <p class="auth-switch-line">
          <button type="button" class="auth-text-link" id="back-signin-social">← Back to Email Sign In</button>
        </p>
      </div>
    `;
    modal.classList.add('open');
    bindCommonModalEvents();

    document.getElementById('back-signin-social')?.addEventListener('click', () => renderSignInView());

    document.querySelectorAll('.saved-social-account').forEach(btn => {
      btn.addEventListener('click', async () => {
        const res = await socialLogin({ provider, name: btn.dataset.sName, email: btn.dataset.sEmail });
        if (res.success) {
          closeModal();
          SkyApp.showToast(`Signed in with ${label} as ${res.user.name}`);
        }
      });
    });

    document.getElementById('sky-social-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await socialLogin({ provider, name: fd.get('name'), email: fd.get('email') });
      if (!res.success) {
        showAuthAlert(res.message, 'error');
        return;
      }
      closeModal();
      SkyApp.showToast(`Signed in with ${label} as ${res.user.name}`);
    });
  }

  function renderAccountView(user) {
    const modal = ensureModalRoot();
    const box = document.getElementById('sky-auth-modal-content');
    const orders = JSON.parse(localStorage.getItem('sky_orders') || '[]');
    const wishlist = JSON.parse(localStorage.getItem('sky_wishlist') || '[]');
    const initials = (user.name || 'SG').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase();

    box.innerHTML = `
      ${authHeaderHtml('My Account', 'Sky Gadgets Hub Member')}
      <div class="auth-modal-body">
        <div style="display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px;background:#F0F9FF;border:1px solid #BAE6FD;margin-bottom:16px;">
          <div class="account-avatar-lg">${SkyApp.escapeHtml(initials)}</div>
          <div style="min-width:0;flex:1;">
            <strong style="display:block;font-size:1rem;color:#0B132B;">${SkyApp.escapeHtml(user.name)}</strong>
            <div style="font-size:0.8rem;color:#475569;overflow:hidden;text-overflow:ellipsis;">${SkyApp.escapeHtml(user.email)}</div>
            <span class="pill-brand" style="margin-top:5px;display:inline-block;">Signed in via ${SkyApp.escapeHtml((user.provider || 'email').toUpperCase())}</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;">
          <div style="padding:12px;border-radius:12px;border:1px solid #E2E8F0;background:#F8FAFC;text-align:center;">
            <div style="font-size:1.3rem;font-weight:900;color:#0369A1;">${orders.length}</div>
            <div style="font-size:0.75rem;font-weight:700;color:#64748B;">Orders Placed</div>
          </div>
          <div style="padding:12px;border-radius:12px;border:1px solid #E2E8F0;background:#F8FAFC;text-align:center;">
            <div style="font-size:1.3rem;font-weight:900;color:#0369A1;">${wishlist.length}</div>
            <div style="font-size:0.75rem;font-weight:700;color:#64748B;">Saved Gadgets</div>
          </div>
        </div>

        ${orders.length ? `
          <div style="margin-bottom:16px;">
            <div style="font-size:0.74rem;font-weight:800;color:#475569;letter-spacing:0.05em;margin-bottom:8px;">RECENT ORDERS</div>
            <div style="display:flex;flex-direction:column;gap:8px;max-height:170px;overflow-y:auto;">
              ${orders.slice(0, 5).map(o => `
                <a href="track-order.html?id=${encodeURIComponent(o.orderId)}" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid #E2E8F0;border-radius:10px;background:#fff;">
                  <div>
                    <strong style="font-size:0.84rem;color:#0369A1;">${SkyApp.escapeHtml(o.orderId)}</strong>
                    <div style="font-size:0.74rem;color:#64748B;">${SkyApp.escapeHtml(o.status || 'Order Confirmed')}</div>
                  </div>
                  <strong style="font-size:0.85rem;color:#0F172A;">${SkyAPI.formatNaira(o.total)}</strong>
                </a>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div style="display:flex;flex-direction:column;gap:8px;">
          <a href="track-order.html" class="btn btn-outline-sky" style="width:100%;">Track an Order</a>
          <button type="button" class="btn" id="btn-sign-out" style="width:100%;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;">Sign Out</button>
        </div>
      </div>
    `;
    modal.classList.add('open');
    bindCommonModalEvents();
    document.getElementById('btn-sign-out')?.addEventListener('click', signOut);
  }

  function renderLegalView(doc = 'terms') {
    const modal = ensureModalRoot();
    const box = document.getElementById('sky-auth-modal-content');
    const isTerms = doc === 'terms';
    box.innerHTML = `
      ${authHeaderHtml(isTerms ? 'Terms of Service' : 'Privacy Policy', 'Sky Gadgets Hub • Port Harcourt')}
      <div class="auth-modal-body" style="font-size:0.84rem;color:#334155;line-height:1.65;">
        ${isTerms ? `
          <p style="margin-bottom:10px;">Welcome to <strong>Sky Gadgets Hub</strong> (Shop AA14, Everyday Supermarket, Choba, Port Harcourt). By browsing, creating an account, or placing an order, you agree to the following terms:</p>
          <ul class="key-features-list" style="margin-bottom:14px;">
            <li>All Brand New devices are genuine factory-sealed units; all UK Used devices pass our 24-point hardware audit.</li>
            <li>Prices reflect live Nigerian market rates and are locked immediately once your order is confirmed.</li>
            <li>Orders placed for pickup are ready at Shop AA14, Everyday Supermarket, Choba, PH; nationwide deliveries ship via insured waybill after live video confirmation.</li>
            <li>Warranty and 7-day swap terms cover verified hardware defects not resulting from drop or liquid damage.</li>
          </ul>
        ` : `
          <p style="margin-bottom:10px;"><strong>Sky Gadgets Hub</strong> respects and protects your personal privacy:</p>
          <ul class="key-features-list" style="margin-bottom:14px;">
            <li>We collect only the name, phone/WhatsApp number, email, and delivery address needed to process and track your orders.</li>
            <li>Account passwords are never stored in plain text — they are cryptographically hashed using industry-standard algorithms.</li>
            <li>We never sell or share your personal details with third-party marketers.</li>
            <li>For data removal or support enquiries, email <strong>Skygadgetshub@gmail.com</strong> or message <strong>0812 080 6046</strong>.</li>
          </ul>
        `}
        <button type="button" class="btn btn-primary" style="width:100%;" id="legal-back-btn">Back to Sign In</button>
      </div>
    `;
    modal.classList.add('open');
    bindCommonModalEvents();
    document.getElementById('legal-back-btn')?.addEventListener('click', () => renderSignInView());
  }

  function updateAccountButton() {
    const btn = document.getElementById('open-account-btn');
    const navBtn = document.getElementById('nav-auth-trigger');
    const user = getCurrentUser();
    if (btn) {
      if (user) {
        const initials = (user.name || 'SG').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase();
        btn.innerHTML = `<span class="header-user-avatar" title="Signed in as ${SkyApp.escapeHtml(user.name)}">${SkyApp.escapeHtml(initials)}</span>`;
        btn.setAttribute('aria-label', `Account (${user.name})`);
      } else {
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
        btn.setAttribute('aria-label', 'Sign in to your account');
      }
    }
    if (navBtn) {
      if (user) {
        const first = (user.name || 'Member').split(/\s+/)[0];
        navBtn.textContent = `My Account (${first})`;
      } else {
        navBtn.textContent = 'Sign In / Create Account';
      }
    }
  }

  return {
    OAUTH_CONFIG,
    getCurrentUser,
    register,
    login,
    requestPasswordReset,
    confirmPasswordReset,
    socialLogin,
    signOut,
    openModal,
    closeModal,
    updateAccountButton
  };
})();
window.SkyAuth = SkyAuth;
