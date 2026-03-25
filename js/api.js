/* ============================================
   API Service - RESTful Table API
   ============================================ */

const api = {
    baseUrl: 'tables',
    
    async request(url, options = {}) {
        const config = {
            headers: { 'Content-Type': 'application/json' },
            ...options
        };
        try {
            const response = await fetch(url, config);
            if (response.status === 204) return null;
            if (!response.ok) {
                const err = await response.text();
                throw new Error(err || `HTTP ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // Generic CRUD
    async list(table, params = {}) {
        const query = new URLSearchParams(params).toString();
        const url = `${this.baseUrl}/${table}${query ? '?' + query : ''}`;
        return this.request(url);
    },
    
    async get(table, id) {
        return this.request(`${this.baseUrl}/${table}/${id}`);
    },
    
    async create(table, data) {
        return this.request(`${this.baseUrl}/${table}`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    async update(table, id, data) {
        return this.request(`${this.baseUrl}/${table}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    async patch(table, id, data) {
        return this.request(`${this.baseUrl}/${table}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    },
    
    async delete(table, id) {
        return this.request(`${this.baseUrl}/${table}/${id}`, {
            method: 'DELETE'
        });
    },
    
    // Rooms
    async getRooms(params = {}) {
        return this.list('rooms', { limit: 100, ...params });
    },
    
    async getRoom(id) {
        return this.get('rooms', id);
    },
    
    // Bookings
    async getBookings(params = {}) {
        return this.list('bookings', { limit: 100, sort: '-created_at', ...params });
    },
    
    async createBooking(data) {
        return this.create('bookings', {
            ...data,
            status: 'pending',
            createdAt: new Date().toISOString()
        });
    },
    
    async updateBookingStatus(id, status, adminResponse = '') {
        return this.patch('bookings', id, { status, adminResponse });
    },
    
    // Restaurant Reservations
    async getReservations(params = {}) {
        return this.list('restaurant_reservations', { limit: 100, sort: '-created_at', ...params });
    },
    
    async createReservation(data) {
        return this.create('restaurant_reservations', {
            ...data,
            status: 'pending',
            createdAt: new Date().toISOString()
        });
    },
    
    async updateReservationStatus(id, status, adminResponse = '') {
        return this.patch('restaurant_reservations', id, { status, adminResponse });
    },
    
    // Menu
    async getMenu(params = {}) {
        return this.list('menu', { limit: 100, ...params });
    },
    
    // Users
    async getUsers(params = {}) {
        return this.list('users', { limit: 100, ...params });
    },
    
    async findUserByEmail(email) {
        const result = await this.list('users', { search: email, limit: 10 });
        if (result && result.data) {
            return result.data.find(u => u.email === email);
        }
        return null;
    },
    
    async createUser(data) {
        return this.create('users', {
            ...data,
            role: 'user',
            createdAt: new Date().toISOString()
        });
    },
    
    // Check room availability
    async checkAvailability(roomId, checkIn, checkOut) {
        const result = await this.getBookings({ limit: 1000 });
        if (!result || !result.data) return true;
        
        const conflicting = result.data.filter(b => {
            if (b.roomId !== roomId) return false;
            if (b.status === 'cancelled') return false;
            // Room NOT available if: checkIn < existingCheckOut AND checkOut > existingCheckIn
            return checkIn < b.checkOut && checkOut > b.checkIn;
        });
        
        return conflicting.length === 0;
    }
};
