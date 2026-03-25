/* ============================================
   Auth Pages - Login & Signup
   ============================================ */

function renderLoginPage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <div class="auth-page">
            <div class="auth-card">
                <div class="text-center" style="margin-bottom:1.5rem;">
                    <i class="fas fa-gem" style="font-size:2rem;color:var(--accent);margin-bottom:0.5rem;display:block;"></i>
                    <h2>${t('auth.loginTitle')}</h2>
                    <p class="auth-subtitle">${t('auth.loginSubtitle')}</p>
                </div>
                <form onsubmit="handleLogin(event)">
                    <div class="form-group">
                        <label class="form-label">${t('auth.email')}</label>
                        <input type="email" class="form-control" id="login-email" placeholder="email@example.com" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">${t('auth.password')}</label>
                        <input type="password" class="form-control" id="login-password" placeholder="••••••••" required>
                    </div>
                    <div id="login-error" style="color:var(--danger);font-size:0.85rem;margin-bottom:1rem;display:none;"></div>
                    <button type="submit" class="btn btn-primary btn-lg btn-block" id="login-btn">
                        <i class="fas fa-sign-in-alt"></i> ${t('auth.login')}
                    </button>
                </form>
                <div class="auth-footer">
                    <p>${t('auth.noAccount')} <a href="#/signup" onclick="router.navigate('/signup')">${t('auth.signup')}</a></p>
                </div>
                <div style="margin-top:1.5rem;padding:1rem;background:var(--bg-secondary);border-radius:var(--radius-md);font-size:0.82rem;color:var(--text-secondary);">
                    <strong>Demo Admin:</strong> admin@hotelbrilant.com / admin123<br>
                    <strong>Demo User:</strong> guest@example.com / guest123
                </div>
            </div>
        </div>
    `;
}

async function handleLogin(e) {
    e.preventDefault();
    const t = (key) => i18n.t(key);
    const btn = document.getElementById('login-btn');
    const errorDiv = document.getElementById('login-error');
    
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('common.loading')}`;
    errorDiv.style.display = 'none';
    
    try {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = await authService.login(email, password);
        
        showToast(`${t('home.welcomeTitle')}, ${user.name}!`, 'success');
        
        if (user.role === 'admin') {
            router.navigate('/admin');
        } else {
            router.navigate('/');
        }
    } catch(err) {
        errorDiv.style.display = 'block';
        errorDiv.textContent = err.message;
        btn.disabled = false;
        btn.innerHTML = `<i class="fas fa-sign-in-alt"></i> ${t('auth.login')}`;
    }
}

function renderSignupPage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <div class="auth-page">
            <div class="auth-card">
                <div class="text-center" style="margin-bottom:1.5rem;">
                    <i class="fas fa-gem" style="font-size:2rem;color:var(--accent);margin-bottom:0.5rem;display:block;"></i>
                    <h2>${t('auth.signupTitle')}</h2>
                    <p class="auth-subtitle">${t('auth.signupSubtitle')}</p>
                </div>
                <form onsubmit="handleSignup(event)">
                    <div class="form-group">
                        <label class="form-label">${t('auth.name')} *</label>
                        <input type="text" class="form-control" id="signup-name" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">${t('auth.email')} *</label>
                        <input type="email" class="form-control" id="signup-email" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">${t('auth.phone')}</label>
                        <input type="tel" class="form-control" id="signup-phone">
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">${t('auth.password')} *</label>
                            <input type="password" class="form-control" id="signup-password" minlength="6" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('auth.confirmPassword')} *</label>
                            <input type="password" class="form-control" id="signup-confirm" required>
                        </div>
                    </div>
                    <div id="signup-error" style="color:var(--danger);font-size:0.85rem;margin-bottom:1rem;display:none;"></div>
                    <button type="submit" class="btn btn-primary btn-lg btn-block" id="signup-btn">
                        <i class="fas fa-user-plus"></i> ${t('auth.signup')}
                    </button>
                </form>
                <div class="auth-footer">
                    <p>${t('auth.hasAccount')} <a href="#/login" onclick="router.navigate('/login')">${t('auth.login')}</a></p>
                </div>
            </div>
        </div>
    `;
}

async function handleSignup(e) {
    e.preventDefault();
    const t = (key) => i18n.t(key);
    const btn = document.getElementById('signup-btn');
    const errorDiv = document.getElementById('signup-error');
    
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;
    
    if (password !== confirm) {
        errorDiv.style.display = 'block';
        errorDiv.textContent = t('auth.errorPassMatch');
        return;
    }
    
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('common.loading')}`;
    errorDiv.style.display = 'none';
    
    try {
        const user = await authService.signup({
            name: document.getElementById('signup-name').value,
            email: document.getElementById('signup-email').value,
            phone: document.getElementById('signup-phone').value,
            password: password
        });
        
        showToast(`${t('home.welcomeTitle')}, ${user.name}!`, 'success');
        router.navigate('/');
    } catch(err) {
        errorDiv.style.display = 'block';
        errorDiv.textContent = err.message;
        btn.disabled = false;
        btn.innerHTML = `<i class="fas fa-user-plus"></i> ${t('auth.signup')}`;
    }
}
