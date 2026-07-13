/* ============================================
   i18n - Internationalization Engine
   ============================================ */

const i18n = {
    translations: {},
    currentLang: 'it',
    supportedLangs: ['it', 'en', 'es', 'fr', 'sq', 'sr', 'uk', 'pl', 'de'],
    
    async init() {
        const saved = localStorage.getItem('hotel_brilant_lang');
        if (saved && this.supportedLangs.includes(saved)) {
            this.currentLang = saved;
        }
        await this.loadLanguage(this.currentLang);
        this.updateUI();
    },
    
    async loadLanguage(lang) {
        if (this.translations[lang]) return;
        try {
            const response = await fetch(`i18n/${lang}.json`);
            this.translations[lang] = await response.json();
        } catch(e) {
            console.error(`Failed to load language: ${lang}`, e);
        }
    },
    
    async setLanguage(lang) {
        if (!this.supportedLangs.includes(lang)) return;
        await this.loadLanguage(lang);
        this.currentLang = lang;
        localStorage.setItem('hotel_brilant_lang', lang);
        document.documentElement.lang = lang;
        this.updateUI();
        // Re-render current page
        if (typeof router !== 'undefined') {
            router.render();
        }
        this.closeLangMenu();
    },
    
    t(key) {
        const trans = this.translations[this.currentLang];
        if (!trans) return key;
        const keys = key.split('.');
        let val = trans;
        for (const k of keys) {
            if (val && typeof val === 'object' && k in val) {
                val = val[k];
            } else {
                return key;
            }
        }
        return val;
    },
    
    updateUI() {
        // Update all elements with data-i18n
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const val = this.t(key);
            if (val !== key) {
                el.textContent = val;
            }
        });
        
        // Update placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const val = this.t(key);
            if (val !== key) {
                el.placeholder = val;
            }
        });
        
        // Update language name in navbar
        const langNameEl = document.getElementById('current-lang-name');
        if (langNameEl) {
            langNameEl.textContent = this.currentLang.toUpperCase();
        }
        
        // Update active language in dropdown
        document.querySelectorAll('.lang-dropdown-content a').forEach(a => {
            a.classList.toggle('active', a.getAttribute('data-lang') === this.currentLang);
        });
    },
    
    closeLangMenu() {
        const dd = document.getElementById('lang-dropdown-content');
        if (dd) dd.classList.remove('show');
    }
};
