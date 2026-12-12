import { Component, OnInit, signal, inject, AfterViewInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BookingsService } from '../../../core/services/bookings.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { RoomsService } from '../../../core/services/rooms.service';
import { Booking, Reservation, Room } from '../../../shared/models/models';


@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [TranslateModule, DatePipe],
  template: `
    <h2 style="margin-bottom:1.5rem;">{{ 'admin.overview' | translate }}</h2>

    @if (loading()) {
      <div class="text-center" style="padding:3rem;">
        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
      </div>
    } @else {
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon blue"><i class="fas fa-calendar-check"></i></div>
          <div class="stat-info"><h4>{{ totalBookings() }}</h4><p>{{ 'admin.totalBookings' | translate }}</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><i class="fas fa-euro-sign"></i></div>
          <div class="stat-info"><h4>&euro;{{ totalRevenue() }}</h4><p>{{ 'admin.totalRevenue' | translate }}</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><i class="fas fa-clock"></i></div>
          <div class="stat-info"><h4>{{ pendingBookings() }}</h4><p>{{ 'admin.pendingBookings' | translate }}</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red"><i class="fas fa-utensils"></i></div>
          <div class="stat-info"><h4>{{ pendingReservations() }}</h4><p>{{ 'admin.restaurantReservations' | translate }}</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon purple"><i class="fas fa-sign-in-alt"></i></div>
          <div class="stat-info"><h4>{{ todayCheckins() }}</h4><p>{{ 'admin.todayCheckIns' | translate }}</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon teal"><i class="fas fa-door-open"></i></div>
          <div class="stat-info"><h4>{{ totalRooms() }}</h4><p>{{ 'admin.tabs.rooms' | translate }}</p></div>
        </div>
      </div>

      <!-- Charts -->
      <div class="charts-grid">
        <div class="chart-container">
          <h3>{{ 'admin.charts.bookingStatus' | translate }}</h3>
          <div style="height:280px;"><canvas id="chart-status"></canvas></div>
        </div>
        <div class="chart-container">
          <h3>{{ 'admin.charts.roomPopularity' | translate }}</h3>
          <div style="height:280px;"><canvas id="chart-rooms"></canvas></div>
        </div>
      </div>

      <!-- Recent bookings table -->
      <div class="admin-table-wrapper">
        <div class="admin-table-header">
          <h3>{{ 'admin.recentBookings' | translate }}</h3>
        </div>
        <table class="admin-table">
          <thead><tr>
            <th>{{ 'admin.booking.guest' | translate }}</th>
            <th>{{ 'admin.booking.room' | translate }}</th>
            <th>{{ 'admin.booking.dates' | translate }}</th>
            <th>{{ 'admin.booking.amount' | translate }}</th>
            <th>{{ 'admin.booking.status' | translate }}</th>
          </tr></thead>
          <tbody>
            @for (b of recentBookings(); track b._id) {
              <tr>
                <td>
                  <strong>{{ b.guestName }}</strong><br>
                  <span style="font-size:0.8rem;color:var(--text-secondary)">{{ b.guestEmail }}</span>
                </td>
                <td>{{ getRoomName(b) }}</td>
                <td>{{ b.checkIn | date:'dd/MM/yy' }} → {{ b.checkOut | date:'dd/MM/yy' }}</td>
                <td><strong>&euro;{{ b.totalPrice }}</strong></td>
                <td><span class="badge" [class]="'badge-' + b.status">{{ b.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class AdminAnalyticsComponent implements OnInit, AfterViewInit {
  private bookingsService    = inject(BookingsService);
  private restaurantService  = inject(RestaurantService);
  private roomsService       = inject(RoomsService);

  loading              = signal(true);
  bookings             = signal<Booking[]>([]);
  reservations         = signal<Reservation[]>([]);
  rooms                = signal<Room[]>([]);

  totalBookings     = signal(0);
  totalRevenue      = signal(0);
  pendingBookings   = signal(0);
  pendingReservations = signal(0);
  todayCheckins     = signal(0);
  totalRooms        = signal(0);
  recentBookings    = signal<Booking[]>([]);

  ngOnInit() {
    Promise.all([
      this.bookingsService.getAll().toPromise(),
      this.restaurantService.getAll().toPromise(),
      this.roomsService.getAll().toPromise(),
    ]).then(([b, r, rooms]: any) => {
      const bList: Booking[]     = Array.isArray(b) ? b : (b?.data ?? []);
      const rList: Reservation[] = Array.isArray(r) ? r : (r?.data ?? []);
      const rmList: Room[]       = Array.isArray(rooms) ? rooms : (rooms?.data ?? []);
      const today = new Date().toISOString().split('T')[0];

      this.bookings.set(bList);
      this.reservations.set(rList);
      this.rooms.set(rmList);
      this.totalBookings.set(bList.length);
      this.totalRevenue.set(bList.filter(x=>x.status!=='cancelled').reduce((s,x)=>s+(x.totalPrice||0),0));
      this.pendingBookings.set(bList.filter(x=>x.status==='pending').length);
      this.pendingReservations.set(rList.filter(x=>x.status==='pending').length);
      this.todayCheckins.set(bList.filter(x=>x.checkIn===today && x.status==='confirmed').length);
      this.totalRooms.set(rmList.length);
      this.recentBookings.set(bList.slice(0, 5));
      this.loading.set(false);

      setTimeout(() => this.renderCharts(bList, rmList), 100);
    }).catch(() => this.loading.set(false));
  }

  ngAfterViewInit() {}

  getRoomName(b: Booking): string {
    if (typeof b.roomId === 'object' && b.roomId !== null) return (b.roomId as any).name ?? '';
    if (b.room) return typeof b.room === 'string' ? b.room : (b.room as any).name ?? '';
    return '';
  }

  private async renderCharts(bookings: Booking[], rooms: Room[]) {
    // Chart.js si carica solo qui (area admin), non su tutte le pagine del sito.
    const { default: Chart } = await import('chart.js/auto');

    const statusCounts = { pending: 0, confirmed: 0, cancelled: 0 };
    bookings.forEach(b => { if ((statusCounts as any)[b.status] !== undefined) (statusCounts as any)[b.status]++; });

    const ctx1 = document.getElementById('chart-status') as HTMLCanvasElement;
    if (ctx1) {
      new Chart(ctx1, {
        type: 'doughnut',
        data: {
          labels: ['Pending', 'Confirmed', 'Cancelled'],
          datasets: [{ data: [statusCounts.pending, statusCounts.confirmed, statusCounts.cancelled],
            backgroundColor: ['#ffc107', '#28a745', '#dc3545'], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
      });
    }

    const roomCounts: Record<string, number> = {};
    bookings.forEach(b => {
      const name = this.getRoomName(b);
      if (name) roomCounts[name] = (roomCounts[name] || 0) + 1;
    });
    const ctx2 = document.getElementById('chart-rooms') as HTMLCanvasElement;
    if (ctx2 && Object.keys(roomCounts).length) {
      new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: Object.keys(roomCounts),
          datasets: [{ label: 'Bookings', data: Object.values(roomCounts),
            backgroundColor: 'rgba(26,58,92,0.7)', borderRadius: 6 }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
      });
    }
  }
}
