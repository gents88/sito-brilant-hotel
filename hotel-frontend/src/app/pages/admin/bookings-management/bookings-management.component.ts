import { Component, OnInit, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BookingsService } from '../../../core/services/bookings.service';
import { Booking } from '../../../shared/models/models';

@Component({
  selector: 'app-bookings-management',
  standalone: true,
  imports: [TranslateModule, DatePipe],
  template: `
    <h2 style="margin-bottom:1.5rem;">{{ 'admin.tabs.bookings' | translate }}</h2>

    @if (loading()) {
      <div class="text-center" style="padding:3rem;">
        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
      </div>
    } @else {
      <div class="admin-table-wrapper">
        <div class="admin-table-header">
          <h3>{{ bookings().length }} {{ 'admin.totalBookings' | translate }}</h3>
        </div>
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead><tr>
              <th>{{ 'admin.booking.guest' | translate }}</th>
              <th>{{ 'admin.booking.room' | translate }}</th>
              <th>{{ 'admin.booking.dates' | translate }}</th>
              <th>{{ 'booking.guests' | translate }}</th>
              <th>{{ 'admin.booking.amount' | translate }}</th>
              <th>{{ 'admin.booking.status' | translate }}</th>
              <th>{{ 'admin.payment.status' | translate }}</th>
              <th>{{ 'admin.booking.actions' | translate }}</th>
            </tr></thead>
            <tbody>
              @for (b of bookings(); track b._id) {
                <tr>
                  <td>
                    <strong>{{ b.guestName }}</strong><br>
                    <span style="font-size:0.78rem;color:var(--text-secondary)">{{ b.guestEmail }}</span><br>
                    @if (b.guestPhone) {
                      <span style="font-size:0.78rem;color:var(--text-secondary)">{{ b.guestPhone }}</span>
                    }
                  </td>
                  <td>{{ getRoomName(b) }}</td>
                  <td style="white-space:nowrap;">
                    {{ b.checkIn | date:'dd/MM/yy' }}<br>→ {{ b.checkOut | date:'dd/MM/yy' }}
                  </td>
                  <td>{{ b.numberOfGuests }}</td>
                  <td><strong>&euro;{{ b.totalPrice }}</strong></td>
                  <td><span class="badge" [class]="'badge-' + b.status">{{ b.status }}</span></td>
                  <td>
                    <span style="font-size:0.78rem;display:flex;align-items:center;gap:0.25rem;">
                      @if (b.paymentMethod === 'paypal') { <i class="fab fa-paypal" style="color:#003087;"></i> }
                      @if (b.paymentMethod === 'iban') { <i class="fas fa-university" style="color:var(--primary);"></i> }
                      @if (b.paymentMethod === 'card') { <i class="fas fa-credit-card" style="color:var(--accent);"></i> }
                      @if (!b.paymentMethod || b.paymentMethod === 'hotel') { <i class="fas fa-hotel"></i> }
                      <span [style.color]="b.paymentStatus === 'paid' ? 'var(--success,#28a745)' :
                                           b.paymentStatus === 'failed' ? 'var(--danger,#dc3545)' : 'var(--text-secondary)'">
                        {{ b.paymentStatus || 'pending' }}
                      </span>
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:0.3rem;flex-wrap:wrap;">
                      @if (b.status === 'pending') {
                        <button class="btn btn-sm btn-success" (click)="updateStatus(b, 'confirmed')" title="Confirm">
                          <i class="fas fa-check"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" (click)="updateStatus(b, 'cancelled')" title="Cancel">
                          <i class="fas fa-times"></i>
                        </button>
                      }
                      <!-- Admin response to guest -->
                      @if (respondId() === b._id) {
                        <div style="display:flex;gap:0.3rem;align-items:center;">
                          <input #responseInput type="text" class="form-control" style="width:160px;padding:0.3rem 0.5rem;font-size:0.8rem;"
                                 placeholder="Response to guest..." [value]="responseText()">
                          <button class="btn btn-sm btn-primary" (click)="sendResponse(b._id, responseInput.value)">
                            <i class="fas fa-paper-plane"></i>
                          </button>
                          <button class="btn btn-sm btn-outline" (click)="respondId.set('')">
                            <i class="fas fa-times"></i>
                          </button>
                        </div>
                      } @else {
                        <button class="btn btn-sm btn-outline" (click)="respondId.set(b._id); responseText.set(b.adminResponse || '')" title="Respond to guest">
                          <i class="fas fa-reply"></i>
                        </button>
                      }
                      <!-- Admin internal notes -->
                      @if (notesId() === b._id) {
                        <div style="display:flex;gap:0.3rem;align-items:center;">
                          <input #notesInput type="text" class="form-control" style="width:160px;padding:0.3rem 0.5rem;font-size:0.8rem;"
                                 placeholder="Internal note..." [value]="notesText()">
                          <button class="btn btn-sm btn-primary" (click)="saveNotes(b._id, notesInput.value)">
                            <i class="fas fa-save"></i>
                          </button>
                          <button class="btn btn-sm btn-outline" (click)="notesId.set('')">
                            <i class="fas fa-times"></i>
                          </button>
                        </div>
                      } @else {
                        <button class="btn btn-sm btn-outline" [class.btn-warning]="!!b.adminNotes"
                                (click)="notesId.set(b._id); notesText.set(b.adminNotes || '')" title="Internal notes">
                          <i class="fas fa-sticky-note"></i>
                        </button>
                      }
                    </div>
                    @if (b.adminNotes && notesId() !== b._id) {
                      <div style="font-size:0.75rem;color:var(--text-secondary);margin-top:0.25rem;max-width:200px;">
                        <i class="fas fa-sticky-note"></i> {{ b.adminNotes }}
                      </div>
                    }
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
export class BookingsManagementComponent implements OnInit {
  private service = inject(BookingsService);

  loading      = signal(true);
  bookings     = signal<Booking[]>([]);
  respondId    = signal('');
  responseText = signal('');
  notesId      = signal('');
  notesText    = signal('');

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getAll().subscribe({
      next: (data: any) => {
        this.bookings.set(Array.isArray(data) ? data : (data?.data ?? []));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getRoomName(b: Booking): string {
    if (typeof b.roomId === 'object' && b.roomId !== null) return (b.roomId as any).name ?? '';
    if (b.room) return typeof b.room === 'string' ? b.room : (b.room as any).name ?? '';
    return '';
  }

  updateStatus(b: Booking, status: string) {
    this.service.updateStatus(b._id, status).subscribe(() => {
      this.bookings.update(list => list.map(x => x._id === b._id ? { ...x, status: status as any } : x));
    });
  }

  sendResponse(id: string, text: string) {
    this.service.respond(id, text).subscribe(() => {
      this.respondId.set('');
      this.load();
    });
  }

  saveNotes(id: string, notes: string) {
    this.service.updateNotes(id, notes).subscribe(() => {
      this.notesId.set('');
      this.bookings.update(list => list.map(x => x._id === id ? { ...x, adminNotes: notes } : x));
    });
  }
}
