import { Component, OnInit, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { Reservation } from '../../../shared/models/models';

@Component({
  selector: 'app-restaurant-management',
  standalone: true,
  imports: [TranslateModule, DatePipe],
  template: `
    <h2 style="margin-bottom:1.5rem;">{{ 'admin.tabs.restaurant' | translate }}</h2>

    @if (loading()) {
      <div class="text-center" style="padding:3rem;">
        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
      </div>
    } @else {
      <div class="admin-table-wrapper">
        <div class="admin-table-header">
          <h3>{{ reservations().length }} {{ 'admin.restaurantReservations' | translate }}</h3>
        </div>
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead><tr>
              <th>{{ 'admin.booking.guest' | translate }}</th>
              <th>{{ 'restaurant.date' | translate }}</th>
              <th>{{ 'restaurant.time' | translate }}</th>
              <th>{{ 'restaurant.guests' | translate }}</th>
              <th>{{ 'admin.booking.status' | translate }}</th>
              <th>{{ 'admin.booking.actions' | translate }}</th>
            </tr></thead>
            <tbody>
              @for (r of reservations(); track r._id) {
                <tr>
                  <td>
                    <strong>{{ r.guestName }}</strong><br>
                    <span style="font-size:0.78rem;color:var(--text-secondary)">{{ r.guestEmail }}</span>
                  </td>
                  <td>{{ r.date | date:'dd/MM/yyyy' }}</td>
                  <td>{{ r.time }}</td>
                  <td>{{ r.numberOfGuests }}</td>
                  <td><span class="badge" [class]="'badge-' + r.status">{{ r.status }}</span></td>
                  <td>
                    <div style="display:flex;gap:0.3rem;flex-wrap:wrap;">
                      @if (r.status === 'pending') {
                        <button class="btn btn-sm btn-success" (click)="updateStatus(r, 'confirmed')">
                          <i class="fas fa-check"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" (click)="updateStatus(r, 'cancelled')">
                          <i class="fas fa-times"></i>
                        </button>
                      }
                      @if (respondId() === r._id) {
                        <div style="display:flex;gap:0.3rem;align-items:center;">
                          <input #responseInput type="text" class="form-control"
                                 style="width:160px;padding:0.3rem 0.5rem;font-size:0.8rem;"
                                 placeholder="Response..." [value]="responseText()">
                          <button class="btn btn-sm btn-primary" (click)="sendResponse(r._id, responseInput.value)">
                            <i class="fas fa-paper-plane"></i>
                          </button>
                          <button class="btn btn-sm btn-outline" (click)="respondId.set('')">
                            <i class="fas fa-times"></i>
                          </button>
                        </div>
                      } @else {
                        <button class="btn btn-sm btn-outline" (click)="respondId.set(r._id); responseText.set(r.adminResponse || '')">
                          <i class="fas fa-reply"></i>
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class RestaurantManagementComponent implements OnInit {
  private service = inject(RestaurantService);

  loading      = signal(true);
  reservations = signal<Reservation[]>([]);
  respondId    = signal('');
  responseText = signal('');

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getAll().subscribe({
      next: (data: any) => {
        this.reservations.set(Array.isArray(data) ? data : (data?.data ?? []));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  updateStatus(r: Reservation, status: string) {
    this.service.updateStatus(r._id, status).subscribe(() => {
      this.reservations.update(list => list.map(x => x._id === r._id ? { ...x, status: status as any } : x));
    });
  }

  sendResponse(id: string, text: string) {
    this.service.respond(id, text).subscribe(() => {
      this.respondId.set('');
      this.load();
    });
  }
}
