/* ============================================
   App - Main Application Initialization
   ============================================ */

// Global UI Helpers
function toggleMobileNav() {
    const links = document.getElementById('nav-links');
    const toggle = document.getElementById('nav-toggle');
    links.classList.toggle('open');
    toggle.classList.toggle('active');
}

function toggleUserMenu() {
    const dd = document.getElementById('user-dropdown-content');
    dd.classList.toggle('show');
    // Close lang menu
    document.getElementById('lang-dropdown-content').classList.remove('show');
}

function toggleLangMenu() {
    const dd = document.getElementById('lang-dropdown-content');
    dd.classList.toggle('show');
    // Close user menu
    const userDD = document.getElementById('user-dropdown-content');
    if (userDD) userDD.classList.remove('show');
}

// Close dropdowns on outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-dropdown')) {
        const dd = document.getElementById('user-dropdown-content');
        if (dd) dd.classList.remove('show');
    }
    if (!e.target.closest('.lang-dropdown')) {
        document.getElementById('lang-dropdown-content').classList.remove('show');
    }
    // Close mobile nav on link click
    if (e.target.closest('.nav-links a') && window.innerWidth <= 768) {
        document.getElementById('nav-links').classList.remove('open');
        document.getElementById('nav-toggle').classList.remove('active');
    }
});

// Toast Notification System
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="${icons[type] || icons.info}"></i>
        <span class="toast-message">${message}</span>
        <span class="toast-close" onclick="this.parentElement.classList.add('removing');setTimeout(()=>this.parentElement.remove(),300)">
            <i class="fas fa-times"></i>
        </span>
    `;
    
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Modal System
function openModal(event) {
    document.getElementById('modal-overlay').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById('modal-overlay').classList.remove('show');
    document.body.style.overflow = '';
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (router.currentRoute === '/') {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
});

// Register Routes
router.register('/', () => renderHomePage());
router.register('/hotel', () => renderHotelPage());
router.register('/hotel/:id', (params) => renderRoomDetailPage(params));
router.register('/restaurant', () => renderRestaurantPage());
router.register('/booking', () => renderBookingPage());
router.register('/login', () => renderLoginPage());
router.register('/signup', () => renderSignupPage());
router.register('/admin', () => renderAdminPage());
router.register('/my-bookings', () => renderMyBookingsPage());

// Initialize Application
async function initApp() {
    try {
        // Load translations
        await i18n.init();
        
        // Initialize auth
        authService.init();
        
        // Initialize router
        router.init();
        
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 600);
        
    } catch (error) {
        console.error('App initialization error:', error);
        document.getElementById('loading-screen').classList.add('hidden');
    }
}

// Start the app
initApp();
