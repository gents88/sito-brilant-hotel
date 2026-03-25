/* ============================================
   Admin Dashboard
   ============================================ */

let adminTab = 'dashboard';
let adminData = { bookings: [], reservations: [], rooms: [], menu: [] };

function renderAdminPage() {
    if (!authService.isAdmin()) {
        router.navigate('/login');
        return;
    }
    
    const app = document.getElementById('app');
    const t = (key) => i18n.t(key);
    
    app.innerHTML = `
        <div class="admin-layout">
            <aside class="admin-sidebar">
                <div class="admin-sidebar-header">
                    <h3><i class="fas fa-gem"></i> Hotel Brilant</h3>
                    <p>${t('admin.welcome')}</p>
                </div>
                <button class="admin-nav-item active" data-tab="dashboard" onclick="switchAdminTab('dashboard')">
                    <i class="fas fa-chart-pie"></i> ${t('admin.tabs.dashboard')}
                </button>
                <button class="admin-nav-item" data-tab="bookings" onclick="switchAdminTab('bookings')">
                    <i class="fas fa-calendar-alt"></i> ${t('admin.tabs.bookings')}
                </button>
                <button class="admin-nav-item" data-tab="restaurant" onclick="switchAdminTab('restaurant')">
                    <i class="fas fa-utensils"></i> ${t('admin.tabs.restaurant')}
                </button>
                <button class="admin-nav-item" data-tab="rooms" onclick="switchAdminTab('rooms')">
                    <i class="fas fa-door-open"></i> ${t('admin.tabs.rooms')}
                </button>
                <button class="admin-nav-item" data-tab="menu" onclick="switchAdminTab('menu')">
                    <i class="fas fa-book-open"></i> ${t('admin.tabs.menu')}
                </button>
            </aside>
            <main class="admin-main" id="admin-main">
                <div class="text-center" style="padding:3rem;">
                    <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
                </div>
            </main>
        </div>
    `;
    
    loadAdminData();
}

async function loadAdminData() {
    try {
        const [bookingsRes, reservationsRes, roomsRes, menuRes] = await Promise.all([
            api.getBookings({ limit: 1000 }),
            api.getReservations({ limit: 1000 }),
            api.getRooms({ limit: 100 }),
            api.getMenu({ limit: 100 })
        ]);
        
        adminData.bookings = bookingsRes.data || [];
        adminData.reservations = reservationsRes.data || [];
        adminData.rooms = roomsRes.data || [];
        adminData.menu = menuRes.data || [];
        
        renderAdminTab();
    } catch(e) {
        console.error('Admin load error:', e);
    }
}

function switchAdminTab(tab) {
    adminTab = tab;
    document.querySelectorAll('.admin-nav-item').forEach(el => {
        el.classList.toggle('active', el.dataset.tab === tab);
    });
    renderAdminTab();
}

function renderAdminTab() {
    switch(adminTab) {
        case 'dashboard': renderAdminDashboard(); break;
        case 'bookings': renderAdminBookings(); break;
        case 'restaurant': renderAdminRestaurant(); break;
        case 'rooms': renderAdminRooms(); break;
        case 'menu': renderAdminMenu(); break;
    }
}

/* ---------- Dashboard ---------- */
function renderAdminDashboard() {
    const t = (key) => i18n.t(key);
    const main = document.getElementById('admin-main');
    
    const bookings = adminData.bookings;
    const totalBookings = bookings.length;
    const totalRevenue = bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + (b.totalPrice || 0), 0);
    const pending = bookings.filter(b => b.status === 'pending').length;
    const restPending = adminData.reservations.filter(r => r.status === 'pending').length;
    const today = new Date().toISOString().split('T')[0];
    const todayCheckins = bookings.filter(b => b.checkIn === today && b.status === 'confirmed').length;
    
    main.innerHTML = `
        <h2 style="margin-bottom:1.5rem;">${t('admin.overview')}</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon blue"><i class="fas fa-calendar-check"></i></div>
                <div class="stat-info"><h4>${totalBookings}</h4><p>${t('admin.totalBookings')}</p></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon green"><i class="fas fa-euro-sign"></i></div>
                <div class="stat-info"><h4>€${totalRevenue.toLocaleString()}</h4><p>${t('admin.totalRevenue')}</p></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon orange"><i class="fas fa-clock"></i></div>
                <div class="stat-info"><h4>${pending}</h4><p>${t('admin.pendingBookings')}</p></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon red"><i class="fas fa-utensils"></i></div>
                <div class="stat-info"><h4>${restPending}</h4><p>${t('admin.restaurantReservations')}</p></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon purple"><i class="fas fa-sign-in-alt"></i></div>
                <div class="stat-info"><h4>${todayCheckins}</h4><p>${t('admin.todayCheckIns')}</p></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon teal"><i class="fas fa-door-open"></i></div>
                <div class="stat-info"><h4>${adminData.rooms.length}</h4><p>${t('admin.tabs.rooms')}</p></div>
            </div>
        </div>
        
        <!-- Charts -->
        <div class="charts-grid">
            <div class="chart-container">
                <h3>${t('admin.charts.bookingStatus')}</h3>
                <div style="height:280px;"><canvas id="chart-status"></canvas></div>
            </div>
            <div class="chart-container">
                <h3>${t('admin.charts.roomPopularity')}</h3>
                <div style="height:280px;"><canvas id="chart-rooms"></canvas></div>
            </div>
        </div>
        
        <!-- Recent Bookings -->
        <div class="admin-table-wrapper">
            <div class="admin-table-header">
                <h3>${t('admin.recentBookings')}</h3>
            </div>
            <table class="admin-table">
                <thead><tr>
                    <th>${t('admin.booking.guest')}</th>
                    <th>${t('admin.booking.room')}</th>
                    <th>${t('admin.booking.dates')}</th>
                    <th>${t('admin.booking.amount')}</th>
                    <th>${t('admin.booking.status')}</th>
                </tr></thead>
                <tbody>
                    ${bookings.slice(0, 5).map(b => `
                    <tr>
                        <td><strong>${b.userName || ''}</strong><br><span style="font-size:0.8rem;color:var(--text-secondary)">${b.userEmail || ''}</span></td>
                        <td>${b.roomName || ''}</td>
                        <td>${b.checkIn} → ${b.checkOut}</td>
                        <td><strong>€${b.totalPrice || 0}</strong></td>
                        <td><span class="badge badge-${b.status}">${t('admin.status.' + b.status)}</span></td>
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    renderDashboardCharts();
}

function renderDashboardCharts() {
    const t = (key) => i18n.t(key);
    const bookings = adminData.bookings;
    
    // Status chart
    const statusCounts = { pending: 0, confirmed: 0, cancelled: 0 };
    bookings.forEach(b => { if (statusCounts[b.status] !== undefined) statusCounts[b.status]++; });
    
    const ctx1 = document.getElementById('chart-status');
    if (ctx1) {
        new Chart(ctx1, {
            type: 'doughnut',
            data: {
                labels: [t('admin.status.pending'), t('admin.status.confirmed'), t('admin.status.cancelled')],
                datasets: [{
                    data: [statusCounts.pending, statusCounts.confirmed, statusCounts.cancelled],
                    backgroundColor: ['#ffc107', '#28a745', '#dc3545'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
        });
    }
    
    // Room popularity
    const roomCounts = {};
    bookings.forEach(b => {
        if (b.roomName) roomCounts[b.roomName] = (roomCounts[b.roomName] || 0) + 1;
    });
    
    const ctx2 = document.getElementById('chart-rooms');
    if (ctx2) {
        new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: Object.keys(roomCounts),
                datasets: [{
                    label: t('admin.totalBookings'),
                    data: Object.values(roomCounts),
                    backgroundColor: 'rgba(26,58,92,0.7)',
                    borderRadius: 6
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
        });
    }
}

/* ---------- Bookings Management ---------- */
function renderAdminBookings() {
    const t = (key) => i18n.t(key);
    const main = document.getElementById('admin-main');
    const bookings = adminData.bookings;
    
    main.innerHTML = `
        <h2 style="margin-bottom:1.5rem;">${t('admin.tabs.bookings')}</h2>
        <div class="admin-table-wrapper">
            <div class="admin-table-header">
                <h3>${bookings.length} ${t('admin.totalBookings')}</h3>
            </div>
            <div style="overflow-x:auto;">
            <table class="admin-table">
                <thead><tr>
                    <th>${t('admin.booking.guest')}</th>
                    <th>${t('admin.booking.room')}</th>
                    <th>${t('admin.booking.dates')}</th>
                    <th>${t('booking.guests')}</th>
                    <th>${t('admin.booking.amount')}</th>
                    <th>${t('admin.booking.status')}</th>
                    <th>${t('admin.booking.actions')}</th>
                </tr></thead>
                <tbody>
                    ${bookings.map(b => `
                    <tr>
                        <td>
                            <strong>${b.userName || ''}</strong><br>
                            <span style="font-size:0.78rem;color:var(--text-secondary)">${b.userEmail || ''}</span><br>
                            <span style="font-size:0.78rem;color:var(--text-secondary)">${b.userPhone || ''}</span>
                        </td>
                        <td>${b.roomName || ''}</td>
                        <td style="white-space:nowrap;">${b.checkIn}<br>→ ${b.checkOut}</td>
                        <td>${b.guests || ''}</td>
                        <td><strong>€${b.totalPrice || 0}</strong></td>
                        <td><span class="badge badge-${b.status}">${t('admin.status.' + b.status)}</span></td>
                        <td>
                            <div style="display:flex;gap:0.3rem;flex-wrap:wrap;">
                                ${b.status === 'pending' ? `
                                    <button class="btn btn-sm btn-success" onclick="adminBookingAction('${b.id}','confirmed')"><i class="fas fa-check"></i></button>
                                    <button class="btn btn-sm btn-danger" onclick="adminBookingAction('${b.id}','cancelled')"><i class="fas fa-times"></i></button>
                                ` : ''}
                                <button class="btn btn-sm btn-outline" onclick="openBookingResponseModal('${b.id}')"><i class="fas fa-reply"></i></button>
                            </div>
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
            </div>
        </div>
    `;
}

async function adminBookingAction(id, status) {
    try {
        await api.updateBookingStatus(id, status);
        const b = adminData.bookings.find(x => x.id === id);
        if (b) b.status = status;
        renderAdminTab();
        showToast(i18n.t('admin.status.' + status), 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

function openBookingResponseModal(id) {
    const t = (key) => i18n.t(key);
    const b = adminData.bookings.find(x => x.id === id);
    if (!b) return;
    
    document.getElementById('modal-body').innerHTML = `
        <h3 style="margin-bottom:1rem;">${t('admin.actions.respond')} - ${b.userName}</h3>
        ${b.notes ? `<p style="margin-bottom:1rem;padding:0.8rem;background:var(--bg-secondary);border-radius:var(--radius-md);font-size:0.9rem;"><strong>${t('admin.booking.notes')}:</strong> ${b.notes}</p>` : ''}
        <div class="form-group">
            <label class="form-label">${t('admin.booking.response')}</label>
            <textarea class="form-control" id="modal-response" rows="4" placeholder="${t('admin.booking.responsePlaceholder')}">${b.adminResponse || ''}</textarea>
        </div>
        <div class="form-group">
            <label class="form-label">${t('admin.booking.status')}</label>
            <select class="form-control" id="modal-status">
                <option value="pending" ${b.status==='pending'?'selected':''}>${t('admin.status.pending')}</option>
                <option value="confirmed" ${b.status==='confirmed'?'selected':''}>${t('admin.status.confirmed')}</option>
                <option value="cancelled" ${b.status==='cancelled'?'selected':''}>${t('admin.status.cancelled')}</option>
            </select>
        </div>
        <button class="btn btn-primary btn-block" onclick="saveBookingResponse('${id}')">
            <i class="fas fa-save"></i> ${t('admin.actions.save')}
        </button>
    `;
    openModal();
}

async function saveBookingResponse(id) {
    const response = document.getElementById('modal-response').value;
    const status = document.getElementById('modal-status').value;
    
    try {
        await api.patch('bookings', id, { adminResponse: response, status: status });
        const b = adminData.bookings.find(x => x.id === id);
        if (b) { b.adminResponse = response; b.status = status; }
        closeModal();
        renderAdminTab();
        showToast(i18n.t('admin.actions.save') + '!', 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

/* ---------- Restaurant Reservations ---------- */
function renderAdminRestaurant() {
    const t = (key) => i18n.t(key);
    const main = document.getElementById('admin-main');
    const reservations = adminData.reservations;
    
    main.innerHTML = `
        <h2 style="margin-bottom:1.5rem;">${t('admin.tabs.restaurant')}</h2>
        <div class="admin-table-wrapper">
            <div class="admin-table-header">
                <h3>${reservations.length} ${t('admin.restaurantReservations')}</h3>
            </div>
            <div style="overflow-x:auto;">
            <table class="admin-table">
                <thead><tr>
                    <th>${t('restaurant.name')}</th>
                    <th>${t('restaurant.date')}</th>
                    <th>${t('restaurant.time')}</th>
                    <th>${t('restaurant.guests')}</th>
                    <th>${t('admin.booking.status')}</th>
                    <th>${t('admin.booking.actions')}</th>
                </tr></thead>
                <tbody>
                    ${reservations.map(r => `
                    <tr>
                        <td>
                            <strong>${r.name || ''}</strong><br>
                            <span style="font-size:0.78rem;color:var(--text-secondary)">${r.email || ''}</span><br>
                            <span style="font-size:0.78rem;color:var(--text-secondary)">${r.phone || ''}</span>
                        </td>
                        <td>${r.date || ''}</td>
                        <td>${r.time || ''}</td>
                        <td>${r.guests || ''}</td>
                        <td><span class="badge badge-${r.status}">${t('admin.status.' + r.status)}</span></td>
                        <td>
                            <div style="display:flex;gap:0.3rem;flex-wrap:wrap;">
                                ${r.status === 'pending' ? `
                                    <button class="btn btn-sm btn-success" onclick="adminReservationAction('${r.id}','confirmed')"><i class="fas fa-check"></i></button>
                                    <button class="btn btn-sm btn-danger" onclick="adminReservationAction('${r.id}','cancelled')"><i class="fas fa-times"></i></button>
                                ` : ''}
                                <button class="btn btn-sm btn-outline" onclick="openReservationResponseModal('${r.id}')"><i class="fas fa-reply"></i></button>
                            </div>
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
            </div>
        </div>
    `;
}

async function adminReservationAction(id, status) {
    try {
        await api.updateReservationStatus(id, status);
        const r = adminData.reservations.find(x => x.id === id);
        if (r) r.status = status;
        renderAdminTab();
        showToast(i18n.t('admin.status.' + status), 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

function openReservationResponseModal(id) {
    const t = (key) => i18n.t(key);
    const r = adminData.reservations.find(x => x.id === id);
    if (!r) return;
    
    document.getElementById('modal-body').innerHTML = `
        <h3 style="margin-bottom:1rem;">${t('admin.actions.respond')} - ${r.name}</h3>
        ${r.message ? `<p style="margin-bottom:1rem;padding:0.8rem;background:var(--bg-secondary);border-radius:var(--radius-md);font-size:0.9rem;"><strong>${t('restaurant.message')}:</strong> ${r.message}</p>` : ''}
        <div class="form-group">
            <label class="form-label">${t('admin.booking.response')}</label>
            <textarea class="form-control" id="modal-res-response" rows="4" placeholder="${t('admin.booking.responsePlaceholder')}">${r.adminResponse || ''}</textarea>
        </div>
        <div class="form-group">
            <label class="form-label">${t('admin.booking.status')}</label>
            <select class="form-control" id="modal-res-status">
                <option value="pending" ${r.status==='pending'?'selected':''}>${t('admin.status.pending')}</option>
                <option value="confirmed" ${r.status==='confirmed'?'selected':''}>${t('admin.status.confirmed')}</option>
                <option value="cancelled" ${r.status==='cancelled'?'selected':''}>${t('admin.status.cancelled')}</option>
            </select>
        </div>
        <button class="btn btn-primary btn-block" onclick="saveReservationResponse('${id}')">
            <i class="fas fa-save"></i> ${t('admin.actions.save')}
        </button>
    `;
    openModal();
}

async function saveReservationResponse(id) {
    const response = document.getElementById('modal-res-response').value;
    const status = document.getElementById('modal-res-status').value;
    
    try {
        await api.patch('restaurant_reservations', id, { adminResponse: response, status: status });
        const r = adminData.reservations.find(x => x.id === id);
        if (r) { r.adminResponse = response; r.status = status; }
        closeModal();
        renderAdminTab();
        showToast(i18n.t('admin.actions.save') + '!', 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

/* ---------- Rooms Management ---------- */
function renderAdminRooms() {
    const t = (key) => i18n.t(key);
    const main = document.getElementById('admin-main');
    const rooms = adminData.rooms;
    
    main.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h2>${t('admin.tabs.rooms')}</h2>
            <button class="btn btn-accent" onclick="openRoomModal()">
                <i class="fas fa-plus"></i> ${t('admin.room.addRoom')}
            </button>
        </div>
        <div class="admin-table-wrapper">
            <div style="overflow-x:auto;">
            <table class="admin-table">
                <thead><tr>
                    <th></th>
                    <th>${t('admin.room.name')}</th>
                    <th>${t('admin.room.type')}</th>
                    <th>${t('admin.room.price')}</th>
                    <th>${t('admin.room.capacity')}</th>
                    <th>${t('admin.room.size')}</th>
                    <th>${t('admin.room.status')}</th>
                    <th>${t('admin.booking.actions')}</th>
                </tr></thead>
                <tbody>
                    ${rooms.map(r => `
                    <tr>
                        <td><img src="${(r.images&&r.images[0])||''}" style="width:60px;height:40px;object-fit:cover;border-radius:4px;"></td>
                        <td><strong>${r.name}</strong></td>
                        <td style="text-transform:capitalize;">${r.type}</td>
                        <td>€${r.pricePerNight}</td>
                        <td>${r.capacity}</td>
                        <td>${r.size} m²</td>
                        <td><span class="badge ${r.available?'badge-confirmed':'badge-cancelled'}">${r.available ? t('admin.room.active') : t('admin.room.inactive')}</span></td>
                        <td>
                            <div style="display:flex;gap:0.3rem;">
                                <button class="btn btn-sm btn-outline" onclick="openRoomModal('${r.id}')"><i class="fas fa-edit"></i></button>
                                <button class="btn btn-sm btn-danger" onclick="deleteRoom('${r.id}')"><i class="fas fa-trash"></i></button>
                            </div>
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
            </div>
        </div>
    `;
}

function openRoomModal(roomId) {
    const t = (key) => i18n.t(key);
    const room = roomId ? adminData.rooms.find(r => r.id === roomId) : null;
    const isEdit = !!room;
    
    document.getElementById('modal-body').innerHTML = `
        <h3 style="margin-bottom:1.5rem;">${isEdit ? t('admin.room.editRoom') : t('admin.room.addRoom')}</h3>
        <div class="form-group">
            <label class="form-label">${t('admin.room.name')} *</label>
            <input type="text" class="form-control" id="room-name" value="${room ? room.name : ''}">
        </div>
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">${t('admin.room.type')} *</label>
                <select class="form-control" id="room-type">
                    ${['standard','superior','deluxe','suite','presidential'].map(tp => 
                        `<option value="${tp}" ${room && room.type===tp?'selected':''}>${tp}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">${t('admin.room.price')} (€) *</label>
                <input type="number" class="form-control" id="room-price" value="${room ? room.pricePerNight : ''}">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">${t('admin.room.capacity')} *</label>
                <input type="number" class="form-control" id="room-capacity" value="${room ? room.capacity : '2'}">
            </div>
            <div class="form-group">
                <label class="form-label">${t('admin.room.size')} *</label>
                <input type="number" class="form-control" id="room-size" value="${room ? room.size : ''}">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">${t('hotel.description')} (IT)</label>
            <textarea class="form-control" id="room-desc" rows="3">${room ? room.description || '' : ''}</textarea>
        </div>
        <div class="form-group">
            <label class="form-label">${t('hotel.description')} (EN)</label>
            <textarea class="form-control" id="room-desc-en" rows="3">${room ? room.descriptionEn || '' : ''}</textarea>
        </div>
        <div class="form-group">
            <label class="form-label">Image URL</label>
            <input type="url" class="form-control" id="room-image" value="${room && room.images && room.images[0] ? room.images[0] : ''}">
        </div>
        <div class="form-group">
            <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;">
                <input type="checkbox" id="room-available" ${!room || room.available ? 'checked' : ''}>
                ${t('admin.room.active')}
            </label>
        </div>
        <button class="btn btn-primary btn-block" onclick="saveRoom('${roomId || ''}')">
            <i class="fas fa-save"></i> ${t('admin.actions.save')}
        </button>
    `;
    openModal();
}

async function saveRoom(roomId) {
    const data = {
        name: document.getElementById('room-name').value,
        type: document.getElementById('room-type').value,
        pricePerNight: parseFloat(document.getElementById('room-price').value),
        capacity: parseInt(document.getElementById('room-capacity').value),
        size: parseInt(document.getElementById('room-size').value),
        description: document.getElementById('room-desc').value,
        descriptionEn: document.getElementById('room-desc-en').value,
        images: [document.getElementById('room-image').value].filter(Boolean),
        available: document.getElementById('room-available').checked,
        services: ['wifi', 'tv', 'aria-condizionata', 'bagno-privato']
    };
    
    try {
        if (roomId) {
            await api.update('rooms', roomId, data);
            const idx = adminData.rooms.findIndex(r => r.id === roomId);
            if (idx !== -1) adminData.rooms[idx] = { ...adminData.rooms[idx], ...data };
        } else {
            data.createdAt = new Date().toISOString();
            const created = await api.create('rooms', data);
            adminData.rooms.push(created);
        }
        closeModal();
        renderAdminTab();
        showToast(i18n.t('admin.actions.save') + '!', 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

async function deleteRoom(id) {
    if (!confirm('Delete this room?')) return;
    try {
        await api.delete('rooms', id);
        adminData.rooms = adminData.rooms.filter(r => r.id !== id);
        renderAdminTab();
        showToast(i18n.t('admin.actions.delete') + '!', 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

/* ---------- Menu Management ---------- */
function renderAdminMenu() {
    const t = (key) => i18n.t(key);
    const main = document.getElementById('admin-main');
    const menu = adminData.menu;
    
    main.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h2>${t('admin.tabs.menu')}</h2>
            <button class="btn btn-accent" onclick="openMenuItemModal()">
                <i class="fas fa-plus"></i> ${t('admin.menuMgmt.addItem')}
            </button>
        </div>
        <div class="admin-table-wrapper">
            <div style="overflow-x:auto;">
            <table class="admin-table">
                <thead><tr>
                    <th></th>
                    <th>${t('admin.menuMgmt.name')}</th>
                    <th>${t('admin.menuMgmt.category')}</th>
                    <th>${t('admin.menuMgmt.price')}</th>
                    <th>${t('admin.menuMgmt.available')}</th>
                    <th>${t('admin.booking.actions')}</th>
                </tr></thead>
                <tbody>
                    ${menu.map(item => `
                    <tr>
                        <td><img src="${item.image || ''}" style="width:60px;height:40px;object-fit:cover;border-radius:4px;"></td>
                        <td><strong>${item.name}</strong><br><span style="font-size:0.78rem;color:var(--text-secondary);">${item.description ? item.description.substring(0,50)+'...' : ''}</span></td>
                        <td style="text-transform:capitalize;">${item.category}</td>
                        <td>€${item.price ? item.price.toFixed(2) : '0.00'}</td>
                        <td><span class="badge ${item.available?'badge-confirmed':'badge-cancelled'}">${item.available ? '✓' : '✗'}</span></td>
                        <td>
                            <div style="display:flex;gap:0.3rem;">
                                <button class="btn btn-sm btn-outline" onclick="openMenuItemModal('${item.id}')"><i class="fas fa-edit"></i></button>
                                <button class="btn btn-sm btn-danger" onclick="deleteMenuItem('${item.id}')"><i class="fas fa-trash"></i></button>
                            </div>
                        </td>
                    </tr>`).join('')}
                </tbody>
            </table>
            </div>
        </div>
    `;
}

function openMenuItemModal(itemId) {
    const t = (key) => i18n.t(key);
    const item = itemId ? adminData.menu.find(m => m.id === itemId) : null;
    const isEdit = !!item;
    
    document.getElementById('modal-body').innerHTML = `
        <h3 style="margin-bottom:1.5rem;">${isEdit ? t('admin.menuMgmt.editItem') : t('admin.menuMgmt.addItem')}</h3>
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">${t('admin.menuMgmt.name')} (IT) *</label>
                <input type="text" class="form-control" id="menu-name" value="${item ? item.name : ''}">
            </div>
            <div class="form-group">
                <label class="form-label">${t('admin.menuMgmt.name')} (EN)</label>
                <input type="text" class="form-control" id="menu-name-en" value="${item ? item.nameEn || '' : ''}">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label class="form-label">${t('admin.menuMgmt.category')} *</label>
                <select class="form-control" id="menu-category">
                    ${['antipasti','primi','secondi','contorni','dolci','bevande','vini'].map(c => 
                        `<option value="${c}" ${item && item.category===c?'selected':''}>${c}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">${t('admin.menuMgmt.price')} (€) *</label>
                <input type="number" step="0.01" class="form-control" id="menu-price" value="${item ? item.price : ''}">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">${t('admin.menuMgmt.description')} (IT)</label>
            <textarea class="form-control" id="menu-desc" rows="2">${item ? item.description || '' : ''}</textarea>
        </div>
        <div class="form-group">
            <label class="form-label">${t('admin.menuMgmt.description')} (EN)</label>
            <textarea class="form-control" id="menu-desc-en" rows="2">${item ? item.descriptionEn || '' : ''}</textarea>
        </div>
        <div class="form-group">
            <label class="form-label">Image URL</label>
            <input type="url" class="form-control" id="menu-image" value="${item ? item.image || '' : ''}">
        </div>
        <div class="form-row">
            <div class="form-group">
                <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;">
                    <input type="checkbox" id="menu-available" ${!item || item.available ? 'checked' : ''}>
                    ${t('admin.menuMgmt.available')}
                </label>
            </div>
            <div class="form-group">
                <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;">
                    <input type="checkbox" id="menu-featured" ${item && item.featured ? 'checked' : ''}>
                    ${t('restaurant.featured')}
                </label>
            </div>
        </div>
        <button class="btn btn-primary btn-block" onclick="saveMenuItem('${itemId || ''}')">
            <i class="fas fa-save"></i> ${t('admin.actions.save')}
        </button>
    `;
    openModal();
}

async function saveMenuItem(itemId) {
    const data = {
        name: document.getElementById('menu-name').value,
        nameEn: document.getElementById('menu-name-en').value,
        category: document.getElementById('menu-category').value,
        price: parseFloat(document.getElementById('menu-price').value),
        description: document.getElementById('menu-desc').value,
        descriptionEn: document.getElementById('menu-desc-en').value,
        image: document.getElementById('menu-image').value,
        available: document.getElementById('menu-available').checked,
        featured: document.getElementById('menu-featured').checked
    };
    
    try {
        if (itemId) {
            await api.update('menu', itemId, data);
            const idx = adminData.menu.findIndex(m => m.id === itemId);
            if (idx !== -1) adminData.menu[idx] = { ...adminData.menu[idx], ...data };
        } else {
            data.createdAt = new Date().toISOString();
            const created = await api.create('menu', data);
            adminData.menu.push(created);
        }
        closeModal();
        renderAdminTab();
        showToast(i18n.t('admin.actions.save') + '!', 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}

async function deleteMenuItem(id) {
    if (!confirm('Delete this menu item?')) return;
    try {
        await api.delete('menu', id);
        adminData.menu = adminData.menu.filter(m => m.id !== id);
        renderAdminTab();
        showToast(i18n.t('admin.actions.delete') + '!', 'success');
    } catch(e) {
        showToast(i18n.t('common.error'), 'error');
    }
}
