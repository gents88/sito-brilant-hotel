/* ============================================
   Home Page
   ============================================ */

function renderHomePage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <!-- Hero -->
        <section class="hero">
            <div class="hero-bg" style="background-image: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=80')"></div>
            <div class="hero-content">
                <div class="hero-subtitle-top">★★★★★</div>
                <h1>${t('home.heroTitle')}</h1>
                <p>${t('home.heroSubtitle')}</p>
                <div class="hero-buttons">
                    <a href="#/booking" class="btn btn-accent btn-lg" onclick="router.navigate('/booking')">
                        <i class="fas fa-calendar-check"></i> ${t('home.heroCta')}
                    </a>
                    <a href="#/restaurant" class="btn btn-outline-white btn-lg" onclick="router.navigate('/restaurant')">
                        <i class="fas fa-utensils"></i> ${t('home.heroCtaMenu')}
                    </a>
                </div>
            </div>
        </section>

        <!-- Welcome -->
        <section class="section">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('home.welcomeTitle')}</h2>
                    <div class="section-divider"></div>
                    <p>${t('home.welcomeText')}</p>
                </div>
            </div>
        </section>

        <!-- Features -->
        <section class="section section-alt">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('home.featuresTitle')}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="grid-4">
                    <div class="feature-card">
                        <div class="feature-icon"><i class="fas fa-bed"></i></div>
                        <h3>${t('home.feature1Title')}</h3>
                        <p>${t('home.feature1Text')}</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon"><i class="fas fa-utensils"></i></div>
                        <h3>${t('home.feature2Title')}</h3>
                        <p>${t('home.feature2Text')}</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon"><i class="fas fa-map-marker-alt"></i></div>
                        <h3>${t('home.feature3Title')}</h3>
                        <p>${t('home.feature3Text')}</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon"><i class="fas fa-wifi"></i></div>
                        <h3>${t('home.feature4Title')}</h3>
                        <p>${t('home.feature4Text')}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Rooms Preview -->
        <section class="section">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('home.roomsTitle')}</h2>
                    <div class="section-divider"></div>
                    <p>${t('home.roomsSubtitle')}</p>
                </div>
                <div class="grid-3" id="home-rooms-grid">
                    <div class="text-center" style="grid-column: 1/-1;padding:3rem;">
                        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
                    </div>
                </div>
                <div class="text-center mt-2">
                    <a href="#/hotel" class="btn btn-primary btn-lg" onclick="router.navigate('/hotel')">
                        <i class="fas fa-door-open"></i> ${t('home.roomsCta')}
                    </a>
                </div>
            </div>
        </section>

        <!-- Restaurant Preview -->
        <section class="section section-dark">
            <div class="section-container">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:3rem;align-items:center;">
                    <div>
                        <h2 style="color:white;font-size:2.2rem;margin-bottom:1rem;">${t('home.restaurantTitle')}</h2>
                        <div class="section-divider" style="margin:1rem 0;"></div>
                        <p style="font-size:1.05rem;opacity:0.85;margin-bottom:2rem;line-height:1.8;">${t('home.restaurantText')}</p>
                        <a href="#/restaurant" class="btn btn-accent btn-lg" onclick="router.navigate('/restaurant')">
                            <i class="fas fa-book-open"></i> ${t('home.restaurantCta')}
                        </a>
                    </div>
                    <div class="gallery-grid" style="grid-template-columns:1fr 1fr;">
                        <div class="gallery-item" style="height:180px;"><img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400" alt="Restaurant" loading="lazy"></div>
                        <div class="gallery-item" style="height:180px;"><img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400" alt="Food" loading="lazy"></div>
                        <div class="gallery-item" style="height:180px;"><img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400" alt="Interior" loading="lazy"></div>
                        <div class="gallery-item" style="height:180px;"><img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400" alt="Wine" loading="lazy"></div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Testimonials -->
        <section class="section section-alt">
            <div class="section-container">
                <div class="section-header">
                    <h2>${t('home.testimonialsTitle')}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="grid-3">
                    <div class="testimonial-card">
                        <div class="testimonial-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
                        <p class="testimonial-text">${t('home.testimonial1')}</p>
                        <p class="testimonial-author">— ${t('home.testimonial1Author')}</p>
                    </div>
                    <div class="testimonial-card">
                        <div class="testimonial-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
                        <p class="testimonial-text">${t('home.testimonial2')}</p>
                        <p class="testimonial-author">— ${t('home.testimonial2Author')}</p>
                    </div>
                    <div class="testimonial-card">
                        <div class="testimonial-stars"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
                        <p class="testimonial-text">${t('home.testimonial3')}</p>
                        <p class="testimonial-author">— ${t('home.testimonial3Author')}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- CTA -->
        <section class="cta-section">
            <h2>${t('home.ctaTitle')}</h2>
            <p>${t('home.ctaText')}</p>
            <a href="#/booking" class="btn btn-accent btn-lg" onclick="router.navigate('/booking')">
                <i class="fas fa-calendar-check"></i> ${t('home.ctaButton')}
            </a>
        </section>
    `;
    
    // Load rooms preview
    loadHomeRooms();
}

async function loadHomeRooms() {
    try {
        const result = await api.getRooms();
        const rooms = (result.data || []).filter(r => r.available).slice(0, 3);
        const grid = document.getElementById('home-rooms-grid');
        if (!grid) return;
        
        grid.innerHTML = rooms.map(room => renderRoomCard(room)).join('');
    } catch(e) {
        console.error('Error loading rooms:', e);
    }
}

function renderRoomCard(room) {
    const t = (key) => i18n.t(key);
    const img = (room.images && room.images.length > 0) ? room.images[0] : 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800';
    const typeLabels = {standard:'Standard',superior:'Superior',deluxe:'Deluxe',suite:'Suite',presidential:'Presidential'};
    
    return `
        <div class="room-card" onclick="router.navigate('/hotel/${room.id}')">
            <div class="room-card-img">
                <img src="${img}" alt="${room.name}" loading="lazy">
                <div class="room-card-badge">${typeLabels[room.type] || room.type}</div>
            </div>
            <div class="room-card-body">
                <h3 class="room-card-title">${room.name}</h3>
                <div class="room-card-meta">
                    <span><i class="fas fa-user-friends"></i> ${room.capacity} ${t('hotel.guests')}</span>
                    <span><i class="fas fa-ruler-combined"></i> ${room.size} ${t('hotel.size')}</span>
                </div>
                <p class="room-card-desc">${getRoomDescription(room)}</p>
                <div class="room-card-footer">
                    <div class="room-card-price">€${room.pricePerNight} <span>${t('hotel.perNight')}</span></div>
                    <a href="#/hotel/${room.id}" class="btn btn-sm btn-primary">${t('hotel.viewDetails')}</a>
                </div>
            </div>
        </div>
    `;
}

function getRoomDescription(room) {
    const lang = i18n.currentLang;
    if (lang === 'en' && room.descriptionEn) return room.descriptionEn;
    if (lang === 'es' && room.descriptionEs) return room.descriptionEs;
    if (lang === 'fr' && room.descriptionFr) return room.descriptionFr;
    if (lang === 'sq' && room.descriptionSq) return room.descriptionSq;
    return room.description || '';
}
