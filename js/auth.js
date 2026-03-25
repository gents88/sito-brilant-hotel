/* ============================================
   Auth Service - Client-side Authentication
   ============================================ */

const authService = {
    currentUser: null,
    
    init() {
        const saved = localStorage.getItem('hotel_brilant_user');
        if (saved) {
            try {
                this.currentUser = JSON.parse(saved);
            } catch(e) {
                localStorage.removeItem('hotel_brilant_user');
            }
        }
        this.updateNavbar();
    },
    
    async login(email, password) {
        const user = await api.findUserByEmail(email);
        if (!user) {
            throw new Error(i18n.t('auth.errorLogin'));
        }
        if (user.password !== password) {
            throw new Error(i18n.t('auth.errorLogin'));
        }
        this.currentUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone || ''
        };
        localStorage.setItem('hotel_brilant_user', JSON.stringify(this.currentUser));
        this.updateNavbar();
        return this.currentUser;
    },
    
    async signup(data) {
        // Check if user already exists
        const existing = await api.findUserByEmail(data.email);
        if (existing) {
            throw new Error(i18n.t('auth.errorSignup'));
        }
        const user = await api.createUser({
            email: data.email,
            password: data.password,
            name: data.name,
            phone: data.phone || ''
        });
        this.currentUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role || 'user',
            phone: user.phone || ''
        };
        localStorage.setItem('hotel_brilant_user', JSON.stringify(this.currentUser));
        this.updateNavbar();
        return this.currentUser;
    },
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem('hotel_brilant_user');
        this.updateNavbar();
        router.navigate('/');
        showToast(i18n.t('nav.logout') + '!', 'success');
    },
    
    isLoggedIn() {
        return !!this.currentUser;
    },
    
    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    },
    
    updateNavbar() {
        const guestNav = document.getElementById('nav-auth-guest');
        const userNav = document.getElementById('nav-auth-user');
        const adminLink = document.getElementById('nav-admin-link');
        const userName = document.getElementById('nav-user-name');
        
        if (this.isLoggedIn()) {
            if (guestNav) guestNav.style.display = 'none';
            if (userNav) userNav.style.display = 'block';
            if (userName) userName.textContent = this.currentUser.name.split(' ')[0];
            if (adminLink) adminLink.style.display = this.isAdmin() ? 'flex' : 'none';
        } else {
            if (guestNav) guestNav.style.display = 'block';
            if (userNav) userNav.style.display = 'none';
        }
    }
};
