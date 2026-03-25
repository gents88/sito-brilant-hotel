/* ============================================
   Restaurant Page - Menu & Reservations
   ============================================ */

function renderRestaurantPage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <div class="page-header">
            <h1>${t('restaurant.title')}</h1>
            <p>${t('restaurant.subtitle')}</p>
        </div>
        
        <!-- Menu Section -->
        <section class="section">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('restaurant.menuTitle')}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="category-tabs" id="menu-category-tabs">
                    <button class="category-tab active" onclick="filterMenu('all')">${t('restaurant.categories.all')}</button>
                    <button class="category-tab" onclick="filterMenu('antipasti')">${t('restaurant.categories.antipasti')}</button>
                    <button class="category-tab" onclick="filterMenu('primi')">${t('restaurant.categories.primi')}</button>
                    <button class="category-tab" onclick="filterMenu('secondi')">${t('restaurant.categories.secondi')}</button>
                    <button class="category-tab" onclick="filterMenu('dolci')">${t('restaurant.categories.dolci')}</button>
                    <button class="category-tab" onclick="filterMenu('bevande')">${t('restaurant.categories.bevande')}</button>
                </div>
                <div class="grid-2" id="menu-grid">
                    <div class="text-center" style="grid-column:1/-1;padding:3rem;">
                        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
                    </div>
                </div>
            </div>
        </section>
        
        <!-- Gallery -->
        <section class="section section-alt">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('restaurant.gallery')}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="gallery-grid">
                    <div class="gallery-item"><img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600" alt="Restaurant" loading="lazy"></div>
                    <div class="gallery-item"><img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600" alt="Interior" loading="lazy"></div>
                    <div class="gallery-item"><img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600" alt="Food" loading="lazy"></div>
                    <div class="gallery-item"><img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600" alt="Bar" loading="lazy"></div>
                    <div class="gallery-item"><img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600" alt="Dish" loading="lazy"></div>
                    <div class="gallery-item"><img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?w=600" alt="Wine" loading="lazy"></div>
                </div>
            </div>
        </section>
        
        <!-- Reservation Form -->
        <section class="section">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('restaurant.reserveTitle')}</h2>
                    <div class="section-divider"></div>
                    <p>${t('restaurant.reserveSubtitle')}</p>
                </div>
                <div style="max-width:700px;margin:0 auto;">
                    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem;margin-bottom:1.5rem;">
                        <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.2rem;text-align:center;">
                            <i class="fas fa-sun" style="color:var(--accent);font-size:1.3rem;margin-bottom:0.5rem;display:block;"></i>
                            <p style="font-size:0.85rem;color:var(--text-secondary);">${t('restaurant.hoursLunch')}</p>
                        </div>
                        <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.2rem;text-align:center;">
                            <i class="fas fa-moon" style="color:var(--accent);font-size:1.3rem;margin-bottom:0.5rem;display:block;"></i>
                            <p style="font-size:0.85rem;color:var(--text-secondary);">${t('restaurant.hoursDinner')}</p>
                        </div>
                        <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.2rem;text-align:center;">
                            <i class="fas fa-info-circle" style="color:var(--accent);font-size:1.3rem;margin-bottom:0.5rem;display:block;"></i>
                            <p style="font-size:0.85rem;color:var(--text-secondary);">${t('restaurant.hoursClosed')}</p>
                        </div>
                    </div>
                    
                    <form id="reservation-form" onsubmit="submitReservation(event)" style="background:white;border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label">${t('restaurant.name')} *</label>
                                <input type="text" class="form-control" id="res-name" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">${t('restaurant.email')} *</label>
                                <input type="email" class="form-control" id="res-email" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label">${t('restaurant.phone')} *</label>
                                <input type="tel" class="form-control" id="res-phone" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">${t('restaurant.guests')} *</label>
                                <select class="form-control" id="res-guests" required>
                                    ${[1,2,3,4,5,6,7,8,9,10].map(n => `<option value="${n}">${n}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label">${t('restaurant.date')} *</label>
                                <input type="date" class="form-control" id="res-date" min="${getTodayDate()}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">${t('restaurant.time')} *</label>
                                <select class="form-control" id="res-time" required>
                                    <option value="12:00">12:00</option>
                                    <option value="12:30">12:30</option>
                                    <option value="13:00">13:00</option>
                                    <option value="13:30">13:30</option>
                                    <option value="14:00">14:00</option>
                                    <option value="14:30">14:30</option>
                                    <option value="19:00">19:00</option>
                                    <option value="19:30" selected>19:30</option>
                                    <option value="20:00">20:00</option>
                                    <option value="20:30">20:30</option>
                                    <option value="21:00">21:00</option>
                                    <option value="21:30">21:30</option>
                                    <option value="22:00">22:00</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('restaurant.message')}</label>
                            <textarea class="form-control" id="res-message" rows="3" placeholder="${t('restaurant.messagePlaceholder')}"></textarea>
                        </div>
                        <button type="submit" class="btn btn-accent btn-lg btn-block" id="res-submit-btn">
                            <i class="fas fa-calendar-check"></i> ${t('restaurant.submit')}
                        </button>
                    </form>
                    <div id="reservation-success" style="display:none;"></div>
                </div>
            </div>
        </section>
    `;
    
    // Pre-fill if logged in
    if (authService.isLoggedIn()) {
        const u = authService.currentUser;
        const nameEl = document.getElementById('res-name');
        const emailEl = document.getElementById('res-email');
        const phoneEl = document.getElementById('res-phone');
        if (nameEl && u.name) nameEl.value = u.name;
        if (emailEl && u.email) emailEl.value = u.email;
        if (phoneEl && u.phone) phoneEl.value = u.phone;
    }
    
    loadMenuItems();
}

let allMenuItems = [];

async function loadMenuItems() {
    try {
        const result = await api.getMenu();
        allMenuItems = (result.data || []).filter(m => m.available);
        renderMenuList(allMenuItems);
    } catch(e) {
        console.error('Error loading menu:', e);
    }
}

function renderMenuList(items) {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;
    
    if (items.length === 0) {
        grid.innerHTML = `<div class="text-center" style="grid-column:1/-1;padding:3rem;"><p style="color:var(--text-secondary)">${i18n.t('common.noResults')}</p></div>`;
        return;
    }
    
    const lang = i18n.currentLang;
    grid.innerHTML = items.map(item => {
        const name = (lang === 'en' && item.nameEn) ? item.nameEn : item.name;
        const desc = (lang === 'en' && item.descriptionEn) ? item.descriptionEn : item.description;
        
        return `
        <div class="menu-card">
            <div class="menu-card-img">
                <img src="${item.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'}" alt="${name}" loading="lazy">
            </div>
            <div class="menu-card-body">
                ${item.featured ? `<span class="menu-card-featured"><i class="fas fa-star"></i> ${i18n.t('restaurant.featured')}</span>` : ''}
                <h4 class="menu-card-name">${name}</h4>
                <p class="menu-card-desc">${desc || ''}</p>
                <div class="menu-card-price">€${item.price.toFixed(2)}</div>
            </div>
        </div>`;
    }).join('');
}

function filterMenu(category) {
    document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    const filtered = category === 'all' ? allMenuItems : allMenuItems.filter(m => m.category === category);
    renderMenuList(filtered);
}

async function submitReservation(e) {
    e.preventDefault();
    const t = (key) => i18n.t(key);
    const btn = document.getElementById('res-submit-btn');
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('common.loading')}`;
    
    try {
        await api.createReservation({
            name: document.getElementById('res-name').value,
            email: document.getElementById('res-email').value,
            phone: document.getElementById('res-phone').value,
            guests: parseInt(document.getElementById('res-guests').value),
            date: document.getElementById('res-date').value,
            time: document.getElementById('res-time').value,
            message: document.getElementById('res-message').value
        });
        
        document.getElementById('reservation-form').style.display = 'none';
        document.getElementById('reservation-success').style.display = 'block';
        document.getElementById('reservation-success').innerHTML = `
            <div class="success-state">
                <div class="success-icon"><i class="fas fa-check"></i></div>
                <h2>${t('restaurant.success')}</h2>
                <p>${t('restaurant.successText')}</p>
                <a href="#/" class="btn btn-primary" onclick="router.navigate('/')">
                    <i class="fas fa-home"></i> Home
                </a>
            </div>
        `;
    } catch(err) {
        showToast(t('common.error'), 'error');
        btn.disabled = false;
        btn.innerHTML = `<i class="fas fa-calendar-check"></i> ${t('restaurant.submit')}`;
    }
}
