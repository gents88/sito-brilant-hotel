/* ============================================
   Booking Page - Multi-step Booking Flow
   ============================================ */

let bookingState = { step: 1, room: null, checkIn: '', checkOut: '', guests: 1, nights: 0, total: 0 };

function renderBookingPage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    // Get params from URL
    const roomParam = router.params.room || '';
    const checkInParam = router.params.checkIn || '';
    const checkOutParam = router.params.checkOut || '';
    
    bookingState = { step: 1, room: null, roomId: roomParam, checkIn: checkInParam, checkOut: checkOutParam, guests: 2, nights: 0, total: 0 };
    
    app.innerHTML = `
        <div class="page-header">
            <h1>${t('booking.title')}</h1>
            <p>${t('booking.subtitle')}</p>
        </div>
        <section class="section">
            <div class="section-container" style="max-width:900px;">
                <!-- Steps Indicator -->
                <div class="booking-steps" id="booking-steps">
                    <div class="booking-step active" id="bstep-1">
                        <span class="booking-step-num">1</span>
                        <span>${t('booking.step1')}</span>
                    </div>
                    <div class="booking-step" id="bstep-2">
                        <span class="booking-step-num">2</span>
                        <span>${t('booking.step2')}</span>
                    </div>
                    <div class="booking-step" id="bstep-3">
                        <span class="booking-step-num">3</span>
                        <span>${t('booking.step3')}</span>
                    </div>
                </div>
                
                <div id="booking-content"></div>
            </div>
        </section>
    `;
    
    renderBookingStep1();
}

async function renderBookingStep1() {
    const t = (key) => i18n.t(key);
    const content = document.getElementById('booking-content');
    
    // Load rooms
    let rooms = [];
    try {
        const result = await api.getRooms();
        rooms = (result.data || []).filter(r => r.available);
    } catch(e) { console.error(e); }
    
    content.innerHTML = `
        <div style="background:white;border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <div class="form-row" style="grid-template-columns:1fr 1fr 1fr;">
                <div class="form-group">
                    <label class="form-label">${t('booking.checkIn')} *</label>
                    <input type="date" class="form-control" id="book-checkin" min="${getTodayDate()}" value="${bookingState.checkIn}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">${t('booking.checkOut')} *</label>
                    <input type="date" class="form-control" id="book-checkout" min="${getTomorrowDate()}" value="${bookingState.checkOut}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">${t('booking.guests')} *</label>
                    <select class="form-control" id="book-guests">
                        ${[1,2,3,4].map(n => `<option value="${n}" ${bookingState.guests===n?'selected':''}>${n}</option>`).join('')}
                    </select>
                </div>
            </div>
            
            <h3 style="margin-bottom:1rem;">${t('booking.selectRoom')} *</h3>
            <div id="booking-rooms-list">
                ${rooms.map(r => {
                    const img = (r.images && r.images.length > 0) ? r.images[0] : '';
                    const selected = bookingState.roomId === r.id;
                    return `
                    <div class="booking-room-option ${selected?'selected':''}" data-room-id="${r.id}" onclick="selectBookingRoom('${r.id}')">
                        <img src="${img}" alt="${r.name}" style="width:120px;height:90px;object-fit:cover;border-radius:var(--radius-md);flex-shrink:0;">
                        <div style="flex:1;padding:0 1rem;">
                            <h4 style="margin-bottom:0.3rem;">${r.name}</h4>
                            <div style="display:flex;gap:1rem;color:var(--text-secondary);font-size:0.85rem;margin-bottom:0.3rem;">
                                <span><i class="fas fa-user-friends"></i> ${r.capacity} ${t('hotel.guests')}</span>
                                <span><i class="fas fa-ruler-combined"></i> ${r.size} ${t('hotel.size')}</span>
                            </div>
                            <p style="font-size:0.85rem;color:var(--text-secondary);">${getRoomDescription(r).substring(0,100)}...</p>
                        </div>
                        <div style="text-align:right;flex-shrink:0;">
                            <div style="font-family:var(--font-heading);font-size:1.4rem;color:var(--primary);font-weight:700;">€${r.pricePerNight}</div>
                            <div style="font-size:0.8rem;color:var(--text-secondary);">${t('hotel.perNight')}</div>
                        </div>
                    </div>`;
                }).join('')}
            </div>
            
            <div id="booking-step1-error" style="color:var(--danger);font-size:0.9rem;margin-top:1rem;display:none;"></div>
            
            <div style="text-align:right;margin-top:1.5rem;">
                <button class="btn btn-primary btn-lg" onclick="bookingNext()">
                    ${t('booking.next')} <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
        <style>
            .booking-room-option { display:flex; align-items:center; padding:1rem; border:2px solid var(--border); border-radius:var(--radius-md); margin-bottom:0.8rem; cursor:pointer; transition: var(--transition-fast); }
            .booking-room-option:hover { border-color: var(--primary-light); background: var(--bg-secondary); }
            .booking-room-option.selected { border-color: var(--accent); background: rgba(212,175,55,0.05); }
        </style>
    `;
    
    // Store rooms for reference
    bookingState.allRooms = rooms;
    if (bookingState.roomId) {
        bookingState.room = rooms.find(r => r.id === bookingState.roomId);
    }
    
    updateBookingSteps(1);
}

function selectBookingRoom(roomId) {
    bookingState.roomId = roomId;
    bookingState.room = bookingState.allRooms.find(r => r.id === roomId);
    document.querySelectorAll('.booking-room-option').forEach(el => {
        el.classList.toggle('selected', el.dataset.roomId === roomId);
    });
}

async function bookingNext() {
    const t = (key) => i18n.t(key);
    const errorDiv = document.getElementById('booking-step1-error');
    
    if (bookingState.step === 1) {
        const checkIn = document.getElementById('book-checkin').value;
        const checkOut = document.getElementById('book-checkout').value;
        const guests = parseInt(document.getElementById('book-guests').value);
        
        if (!checkIn || !checkOut || checkIn >= checkOut) {
            errorDiv.style.display = 'block';
            errorDiv.textContent = t('booking.errorDates');
            return;
        }
        if (!bookingState.roomId || !bookingState.room) {
            errorDiv.style.display = 'block';
            errorDiv.textContent = t('booking.errorFields');
            return;
        }
        
        // Check availability
        const available = await api.checkAvailability(bookingState.roomId, checkIn, checkOut);
        if (!available) {
            errorDiv.style.display = 'block';
            errorDiv.textContent = t('booking.errorAvailability');
            return;
        }
        
        bookingState.checkIn = checkIn;
        bookingState.checkOut = checkOut;
        bookingState.guests = guests;
        bookingState.nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24));
        bookingState.total = bookingState.nights * bookingState.room.pricePerNight;
        bookingState.step = 2;
        
        renderBookingStep2();
    } else if (bookingState.step === 2) {
        const name = document.getElementById('book-name').value;
        const email = document.getElementById('book-email').value;
        const phone = document.getElementById('book-phone').value;
        const errorDiv2 = document.getElementById('booking-step2-error');
        
        if (!name || !email || !phone) {
            errorDiv2.style.display = 'block';
            errorDiv2.textContent = t('booking.errorFields');
            return;
        }
        
        bookingState.userName = name;
        bookingState.userEmail = email;
        bookingState.userPhone = phone;
        bookingState.notes = document.getElementById('book-notes').value;
        bookingState.step = 3;
        
        renderBookingStep3();
    }
}

function bookingBack() {
    if (bookingState.step === 2) {
        bookingState.step = 1;
        renderBookingStep1();
    } else if (bookingState.step === 3) {
        bookingState.step = 2;
        renderBookingStep2();
    }
}

function renderBookingStep2() {
    const t = (key) => i18n.t(key);
    const content = document.getElementById('booking-content');
    const user = authService.currentUser;
    
    content.innerHTML = `
        <div style="background:white;border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <h3 style="margin-bottom:1.5rem;">${t('booking.yourDetails')}</h3>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">${t('booking.fullName')} *</label>
                    <input type="text" class="form-control" id="book-name" value="${user ? user.name : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">${t('booking.email')} *</label>
                    <input type="email" class="form-control" id="book-email" value="${user ? user.email : ''}" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">${t('booking.phone')} *</label>
                    <input type="tel" class="form-control" id="book-phone" value="${user ? (user.phone || '') : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">${t('booking.guests')}</label>
                    <input type="text" class="form-control" value="${bookingState.guests}" disabled>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">${t('booking.notes')}</label>
                <textarea class="form-control" id="book-notes" rows="3" placeholder="${t('booking.notesPlaceholder')}">${bookingState.notes || ''}</textarea>
            </div>
            
            <!-- Summary sidebar -->
            <div class="booking-summary mt-2">
                <h4 style="margin-bottom:1rem;">${t('booking.summary')}</h4>
                <div class="booking-summary-row"><span>${t('booking.room')}</span><span>${bookingState.room.name}</span></div>
                <div class="booking-summary-row"><span>${t('booking.checkIn')}</span><span>${bookingState.checkIn}</span></div>
                <div class="booking-summary-row"><span>${t('booking.checkOut')}</span><span>${bookingState.checkOut}</span></div>
                <div class="booking-summary-row"><span>${t('booking.nights')}</span><span>${bookingState.nights}</span></div>
                <div class="booking-summary-row"><span>${t('booking.pricePerNight')}</span><span>€${bookingState.room.pricePerNight}</span></div>
                <div class="booking-summary-row total"><span>${t('booking.total')}</span><span>€${bookingState.total}</span></div>
            </div>
            
            <div id="booking-step2-error" style="color:var(--danger);font-size:0.9rem;margin-top:1rem;display:none;"></div>
            
            <div style="display:flex;justify-content:space-between;margin-top:1.5rem;">
                <button class="btn btn-outline" onclick="bookingBack()">
                    <i class="fas fa-arrow-left"></i> ${t('booking.back')}
                </button>
                <button class="btn btn-primary btn-lg" onclick="bookingNext()">
                    ${t('booking.next')} <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `;
    
    updateBookingSteps(2);
}

function renderBookingStep3() {
    const t = (key) => i18n.t(key);
    const content = document.getElementById('booking-content');
    
    content.innerHTML = `
        <div style="background:white;border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <h3 style="margin-bottom:1.5rem;">${t('booking.summary')}</h3>
            
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:2rem;">
                <div>
                    <h4 style="color:var(--text-secondary);font-size:0.85rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:1rem;">
                        ${t('booking.room')}
                    </h4>
                    <div style="display:flex;gap:1rem;align-items:center;margin-bottom:1.5rem;">
                        <img src="${bookingState.room.images?.[0] || ''}" style="width:100px;height:70px;object-fit:cover;border-radius:var(--radius-md);">
                        <div>
                            <h4>${bookingState.room.name}</h4>
                            <p style="font-size:0.85rem;color:var(--text-secondary);">€${bookingState.room.pricePerNight} ${t('hotel.perNight')}</p>
                        </div>
                    </div>
                    
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                        <div><p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">${t('booking.checkIn')}</p><p style="font-weight:600;">${bookingState.checkIn}</p></div>
                        <div><p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">${t('booking.checkOut')}</p><p style="font-weight:600;">${bookingState.checkOut}</p></div>
                        <div><p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">${t('booking.nights')}</p><p style="font-weight:600;">${bookingState.nights}</p></div>
                        <div><p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">${t('booking.guests')}</p><p style="font-weight:600;">${bookingState.guests}</p></div>
                    </div>
                </div>
                
                <div>
                    <h4 style="color:var(--text-secondary);font-size:0.85rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:1rem;">
                        ${t('booking.yourDetails')}
                    </h4>
                    <p style="margin-bottom:0.5rem;"><strong>${bookingState.userName}</strong></p>
                    <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:0.3rem;"><i class="fas fa-envelope" style="width:16px;"></i> ${bookingState.userEmail}</p>
                    <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:0.3rem;"><i class="fas fa-phone" style="width:16px;"></i> ${bookingState.userPhone}</p>
                    ${bookingState.notes ? `<p style="font-size:0.9rem;color:var(--text-secondary);margin-top:1rem;"><strong>${t('booking.notes')}:</strong> ${bookingState.notes}</p>` : ''}
                </div>
            </div>
            
            <div class="booking-summary mt-2">
                <div class="booking-summary-row"><span>${bookingState.nights} ${t('booking.nights')} × €${bookingState.room.pricePerNight}</span><span>€${bookingState.total}</span></div>
                <div class="booking-summary-row total"><span>${t('booking.total')}</span><span>€${bookingState.total}</span></div>
            </div>
            
            <div style="display:flex;justify-content:space-between;margin-top:1.5rem;">
                <button class="btn btn-outline" onclick="bookingBack()">
                    <i class="fas fa-arrow-left"></i> ${t('booking.back')}
                </button>
                <button class="btn btn-accent btn-lg" id="confirm-booking-btn" onclick="confirmBooking()">
                    <i class="fas fa-check"></i> ${t('booking.confirm')}
                </button>
            </div>
        </div>
    `;
    
    updateBookingSteps(3);
}

async function confirmBooking() {
    const t = (key) => i18n.t(key);
    const btn = document.getElementById('confirm-booking-btn');
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('common.loading')}`;
    
    try {
        await api.createBooking({
            roomId: bookingState.roomId,
            roomName: bookingState.room.name,
            userId: authService.currentUser?.id || '',
            userName: bookingState.userName,
            userEmail: bookingState.userEmail,
            userPhone: bookingState.userPhone,
            checkIn: bookingState.checkIn,
            checkOut: bookingState.checkOut,
            guests: bookingState.guests,
            totalPrice: bookingState.total,
            notes: bookingState.notes || ''
        });
        
        const content = document.getElementById('booking-content');
        content.innerHTML = `
            <div class="success-state">
                <div class="success-icon"><i class="fas fa-check"></i></div>
                <h2>${t('booking.success')}</h2>
                <p>${t('booking.successText')}</p>
                <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;">
                    <a href="#/" class="btn btn-primary" onclick="router.navigate('/')">
                        <i class="fas fa-home"></i> Home
                    </a>
                    ${authService.isLoggedIn() ? `
                    <a href="#/my-bookings" class="btn btn-outline" onclick="router.navigate('/my-bookings')">
                        <i class="fas fa-calendar-check"></i> ${t('nav.myBookings')}
                    </a>` : ''}
                </div>
            </div>
        `;
        
        // Update steps all completed
        for (let i=1; i<=3; i++) {
            const stepEl = document.getElementById(`bstep-${i}`);
            if (stepEl) { stepEl.classList.remove('active'); stepEl.classList.add('completed'); }
        }
    } catch(err) {
        showToast(t('common.error'), 'error');
        btn.disabled = false;
        btn.innerHTML = `<i class="fas fa-check"></i> ${t('booking.confirm')}`;
    }
}

function updateBookingSteps(current) {
    for (let i = 1; i <= 3; i++) {
        const stepEl = document.getElementById(`bstep-${i}`);
        if (!stepEl) continue;
        stepEl.classList.remove('active', 'completed');
        if (i < current) stepEl.classList.add('completed');
        if (i === current) stepEl.classList.add('active');
    }
}

// My Bookings Page
function renderMyBookingsPage() {
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    if (!authService.isLoggedIn()) {
        router.navigate('/login');
        return;
    }
    
    app.innerHTML = `
        <div class="page-header">
            <h1>${t('nav.myBookings')}</h1>
        </div>
        <section class="section">
            <div class="section-container" id="my-bookings-content">
                <div class="text-center" style="padding:3rem;">
                    <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
                </div>
            </div>
        </section>
    `;
    
    loadMyBookings();
}

async function loadMyBookings() {
    const t = (key) => i18n.t(key);
    const content = document.getElementById('my-bookings-content');
    
    try {
        const result = await api.getBookings({ limit: 100 });
        const userEmail = authService.currentUser.email;
        const bookings = (result.data || []).filter(b => b.userEmail === userEmail);
        
        if (bookings.length === 0) {
            content.innerHTML = `<div class="text-center" style="padding:3rem;"><p style="color:var(--text-secondary);font-size:1.1rem;">${t('common.noResults')}</p><a href="#/booking" class="btn btn-primary mt-2">${t('nav.booking')}</a></div>`;
            return;
        }
        
        content.innerHTML = `
            <div class="admin-table-wrapper">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>${t('admin.booking.room')}</th>
                            <th>${t('admin.booking.dates')}</th>
                            <th>${t('admin.booking.amount')}</th>
                            <th>${t('admin.booking.status')}</th>
                            <th>${t('admin.booking.response')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${bookings.map(b => `
                        <tr>
                            <td><strong>${b.roomName || ''}</strong></td>
                            <td>${b.checkIn} → ${b.checkOut}</td>
                            <td><strong>€${b.totalPrice}</strong></td>
                            <td><span class="badge badge-${b.status}">${t('admin.status.' + b.status)}</span></td>
                            <td style="max-width:200px;font-size:0.85rem;color:var(--text-secondary);">${b.adminResponse || '—'}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch(e) {
        content.innerHTML = `<div class="text-center"><p style="color:var(--danger)">${t('common.error')}</p></div>`;
    }
}
