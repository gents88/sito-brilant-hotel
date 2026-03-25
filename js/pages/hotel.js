/* ============================================
   Hotel Page - Room Listing & Details
   ============================================ */

function renderHotelPage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <div class="page-header">
            <h1>${t('hotel.title')}</h1>
            <p>${t('hotel.subtitle')}</p>
        </div>
        <section class="section">
            <div class="section-container">
                <div class="filter-tabs" id="room-filters">
                    <button class="filter-tab active" onclick="filterRooms('all')">${t('hotel.filterAll')}</button>
                    <button class="filter-tab" onclick="filterRooms('standard')">${t('hotel.filterStandard')}</button>
                    <button class="filter-tab" onclick="filterRooms('superior')">${t('hotel.filterSuperior')}</button>
                    <button class="filter-tab" onclick="filterRooms('deluxe')">${t('hotel.filterDeluxe')}</button>
                    <button class="filter-tab" onclick="filterRooms('suite')">${t('hotel.filterSuite')}</button>
                    <button class="filter-tab" onclick="filterRooms('presidential')">${t('hotel.filterPresidential')}</button>
                </div>
                <div class="grid-3" id="rooms-grid">
                    <div class="text-center" style="grid-column:1/-1;padding:3rem;">
                        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
                    </div>
                </div>
            </div>
        </section>
    `;
    
    loadAllRooms();
}

let allRooms = [];

async function loadAllRooms() {
    try {
        const result = await api.getRooms();
        allRooms = (result.data || []).filter(r => r.available);
        renderRoomsList(allRooms);
    } catch(e) {
        console.error('Error loading rooms:', e);
    }
}

function renderRoomsList(rooms) {
    const grid = document.getElementById('rooms-grid');
    if (!grid) return;
    
    if (rooms.length === 0) {
        grid.innerHTML = `<div class="text-center" style="grid-column:1/-1;padding:3rem;"><p style="color:var(--text-secondary)">${i18n.t('common.noResults')}</p></div>`;
        return;
    }
    
    grid.innerHTML = rooms.map(room => renderRoomCard(room)).join('');
}

function filterRooms(type) {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    const filtered = type === 'all' ? allRooms : allRooms.filter(r => r.type === type);
    renderRoomsList(filtered);
}

// Room Detail Page
function renderRoomDetailPage(params) {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <div class="page-header">
            <h1>${t('hotel.roomDetails')}</h1>
        </div>
        <section class="section">
            <div class="section-container" id="room-detail-content">
                <div class="text-center" style="padding:3rem;">
                    <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
                </div>
            </div>
        </section>
    `;
    
    loadRoomDetail(params.id);
}

const serviceIcons = {
    'wifi': 'fas fa-wifi', 'tv': 'fas fa-tv', 'aria-condizionata': 'fas fa-snowflake',
    'minibar': 'fas fa-wine-glass-alt', 'bagno-privato': 'fas fa-bath', 'balcone': 'fas fa-mountain',
    'cassaforte': 'fas fa-lock', 'accappatoio': 'fas fa-tshirt', 'servizio-camera': 'fas fa-concierge-bell',
    'jacuzzi': 'fas fa-hot-tub', 'colazione-inclusa': 'fas fa-coffee', 'butler': 'fas fa-user-tie',
    'terrazza-privata': 'fas fa-sun', 'sala-pranzo': 'fas fa-utensils', 'lettino-bambini': 'fas fa-baby'
};

const serviceLabels = {
    'wifi': 'Wi-Fi', 'tv': 'TV', 'aria-condizionata': 'A/C', 'minibar': 'Minibar',
    'bagno-privato': 'Bagno Privato', 'balcone': 'Balcone', 'cassaforte': 'Cassaforte',
    'accappatoio': 'Accappatoio', 'servizio-camera': 'Room Service', 'jacuzzi': 'Jacuzzi',
    'colazione-inclusa': 'Colazione', 'butler': 'Butler', 'terrazza-privata': 'Terrazza',
    'sala-pranzo': 'Sala Pranzo', 'lettino-bambini': 'Lettino Bimbi'
};

async function loadRoomDetail(roomId) {
    try {
        const room = await api.getRoom(roomId);
        const content = document.getElementById('room-detail-content');
        if (!content || !room) return;
        
        const t = (key) => i18n.t(key);
        const images = room.images || [];
        const services = room.services || [];
        
        content.innerHTML = `
            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:2.5rem;align-items:start;">
                <div>
                    <!-- Image Gallery -->
                    <div style="border-radius:var(--radius-lg);overflow:hidden;margin-bottom:1.5rem;">
                        <img id="room-main-img" src="${images[0] || ''}" alt="${room.name}" 
                             style="width:100%;height:400px;object-fit:cover;">
                    </div>
                    ${images.length > 1 ? `
                    <div style="display:flex;gap:0.5rem;margin-bottom:2rem;">
                        ${images.map((img, i) => `
                            <div style="flex:1;border-radius:var(--radius-md);overflow:hidden;cursor:pointer;border:3px solid ${i===0?'var(--accent)':'transparent'};" 
                                 onclick="changeRoomImg('${img}', this)">
                                <img src="${img}" alt="" style="width:100%;height:80px;object-fit:cover;">
                            </div>
                        `).join('')}
                    </div>` : ''}
                    
                    <h2 style="margin-bottom:1rem;">${t('hotel.description')}</h2>
                    <p style="color:var(--text-secondary);line-height:1.8;margin-bottom:2rem;">${getRoomDescription(room)}</p>
                    
                    <h3 style="margin-bottom:1rem;">${t('hotel.services')}</h3>
                    <div class="room-services" style="gap:0.6rem;">
                        ${services.map(s => `
                            <span class="room-service-tag" style="padding:0.4rem 0.8rem;font-size:0.85rem;">
                                <i class="${serviceIcons[s] || 'fas fa-check'}"></i> ${serviceLabels[s] || s}
                            </span>
                        `).join('')}
                    </div>
                </div>
                
                <div>
                    <!-- Booking Sidebar -->
                    <div style="background:white;border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow-md);position:sticky;top:calc(var(--nav-height) + 1.5rem);">
                        <h3 style="margin-bottom:0.5rem;">${room.name}</h3>
                        <div class="room-card-meta" style="margin-bottom:1.5rem;">
                            <span><i class="fas fa-user-friends"></i> ${room.capacity} ${t('hotel.guests')}</span>
                            <span><i class="fas fa-ruler-combined"></i> ${room.size} ${t('hotel.size')}</span>
                        </div>
                        
                        <div style="text-align:center;margin-bottom:1.5rem;">
                            <div style="font-family:var(--font-heading);font-size:2.5rem;color:var(--primary);font-weight:700;">
                                €${room.pricePerNight}
                            </div>
                            <div style="color:var(--text-secondary);font-size:0.9rem;">${t('hotel.perNight')}</div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">${t('booking.checkIn')}</label>
                            <input type="date" class="form-control" id="detail-checkin" min="${getTodayDate()}" onchange="checkDetailAvailability('${room.id}', ${room.pricePerNight})">
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('booking.checkOut')}</label>
                            <input type="date" class="form-control" id="detail-checkout" min="${getTomorrowDate()}" onchange="checkDetailAvailability('${room.id}', ${room.pricePerNight})">
                        </div>
                        
                        <div id="detail-availability" style="margin-bottom:1rem;"></div>
                        <div id="detail-price-calc" style="margin-bottom:1.5rem;"></div>
                        
                        <a href="#/booking?room=${room.id}" class="btn btn-accent btn-lg btn-block" id="detail-book-btn">
                            <i class="fas fa-calendar-check"></i> ${t('hotel.bookNow')}
                        </a>
                    </div>
                </div>
            </div>
        `;
    } catch(e) {
        console.error('Error loading room:', e);
    }
}

function changeRoomImg(src, el) {
    document.getElementById('room-main-img').src = src;
    el.parentElement.querySelectorAll('div').forEach(d => d.style.borderColor = 'transparent');
    el.style.borderColor = 'var(--accent)';
}

async function checkDetailAvailability(roomId, price) {
    const checkIn = document.getElementById('detail-checkin').value;
    const checkOut = document.getElementById('detail-checkout').value;
    const availDiv = document.getElementById('detail-availability');
    const priceDiv = document.getElementById('detail-price-calc');
    const bookBtn = document.getElementById('detail-book-btn');
    
    if (!checkIn || !checkOut || checkIn >= checkOut) {
        availDiv.innerHTML = '';
        priceDiv.innerHTML = '';
        return;
    }
    
    const available = await api.checkAvailability(roomId, checkIn, checkOut);
    const t = (key) => i18n.t(key);
    
    if (available) {
        availDiv.innerHTML = `<div style="display:flex;align-items:center;gap:0.5rem;color:var(--success);font-weight:600;"><i class="fas fa-check-circle"></i> ${t('hotel.available')}</div>`;
        const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24));
        const total = nights * price;
        priceDiv.innerHTML = `
            <div class="booking-summary" style="padding:1rem;">
                <div class="booking-summary-row"><span>${nights} ${t('booking.nights')}</span><span>€${price} × ${nights}</span></div>
                <div class="booking-summary-row total"><span>${t('booking.total')}</span><span>€${total}</span></div>
            </div>
        `;
        bookBtn.href = `#/booking?room=${roomId}&checkIn=${checkIn}&checkOut=${checkOut}`;
    } else {
        availDiv.innerHTML = `<div style="display:flex;align-items:center;gap:0.5rem;color:var(--danger);font-weight:600;"><i class="fas fa-times-circle"></i> ${t('hotel.notAvailable')}</div>`;
        priceDiv.innerHTML = '';
    }
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function getTomorrowDate() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
}
