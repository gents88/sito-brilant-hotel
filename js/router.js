/* ============================================
   Router - Hash-based SPA Router
   ============================================ */

const router = {
    routes: {},
    currentRoute: null,
    params: {},
    
    register(path, handler) {
        this.routes[path] = handler;
    },
    
    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
    },
    
    navigate(path) {
        window.location.hash = path;
    },
    
    handleRoute() {
        const hash = window.location.hash.slice(1) || '/';
        const parts = hash.split('?');
        const path = parts[0];
        
        // Parse query params
        this.params = {};
        if (parts[1]) {
            const searchParams = new URLSearchParams(parts[1]);
            for (const [key, val] of searchParams) {
                this.params[key] = val;
            }
        }
        
        // Find matching route
        let handler = null;
        let routeParams = {};
        
        // Exact match first
        if (this.routes[path]) {
            handler = this.routes[path];
        } else {
            // Pattern matching (e.g., /hotel/:id)
            for (const [pattern, h] of Object.entries(this.routes)) {
                const regex = this.patternToRegex(pattern);
                const match = path.match(regex);
                if (match) {
                    handler = h;
                    const paramNames = (pattern.match(/:(\w+)/g) || []).map(p => p.slice(1));
                    paramNames.forEach((name, i) => {
                        routeParams[name] = match[i + 1];
                    });
                    break;
                }
            }
        }
        
        this.currentRoute = path;
        this.routeParams = routeParams;
        
        if (handler) {
            // Scroll to top
            window.scrollTo(0, 0);
            
            // Update navbar style
            this.updateNavbarStyle(path);
            
            // Update active nav link
            this.updateActiveNav(path);
            
            // Show/hide footer based on admin page
            this.updateFooter(path);
            
            // Render page
            handler(routeParams);
            
            // Update i18n
            setTimeout(() => i18n.updateUI(), 50);
        } else {
            // 404
            this.render404();
        }
    },
    
    render() {
        this.handleRoute();
    },
    
    patternToRegex(pattern) {
        const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const withParams = escaped.replace(/:(\w+)/g, '([^/]+)');
        return new RegExp(`^${withParams}$`);
    },
    
    updateNavbarStyle(path) {
        const navbar = document.getElementById('navbar');
        if (path === '/') {
            navbar.classList.remove('solid');
            // Will be handled by scroll
        } else {
            navbar.classList.add('solid');
        }
    },
    
    updateActiveNav(path) {
        document.querySelectorAll('.nav-links > li > a').forEach(a => {
            a.classList.remove('active');
            const href = a.getAttribute('href');
            if (href) {
                const route = href.replace('#', '');
                if (route === path || (route !== '/' && path.startsWith(route))) {
                    a.classList.add('active');
                }
            }
        });
    },
    
    updateFooter(path) {
        const footer = document.getElementById('main-footer');
        if (footer) {
            footer.style.display = path.startsWith('/admin') ? 'none' : 'block';
        }
    },
    
    render404() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="page-header">
                <h1>404</h1>
                <p>Pagina non trovata</p>
            </div>
            <div class="section" style="text-align:center;">
                <div class="section-container">
                    <p style="font-size:1.1rem;color:var(--text-secondary);margin-bottom:2rem;">
                        La pagina che cerchi non esiste.
                    </p>
                    <a href="#/" class="btn btn-primary" onclick="router.navigate('/')">
                        <i class="fas fa-home"></i> Torna alla Home
                    </a>
                </div>
            </div>
        `;
    }
};
