import { Component, OnInit, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentsService } from '../../../core/services/payments.service';
import { Booking } from '../../../shared/models/models';

@Component({
  selector: 'app-payments-management',
  standalone: true,
  imports: [TranslateModule, DatePipe],
  template: `
    <h2 style="margin-bottom:1.5rem;"><i class="fas fa-credit-card"></i> {{ 'admin.tabs.payments' | translate }}</h2>

    <!-- Filter bar -->
    <div style="display:flex;gap:0.75rem;margin-bottom:1.5rem;flex-wrap:wrap;">
      <button class="btn btn-sm" [class.btn-primary]="filter()===''" [class.btn-outline]="filter()!==''"
              (click)="setFilter('')">{{ 'admin.payment.all' | translate }}</button>
      <button class="btn btn-sm" [class.btn-warning]="filter()==='pending'" [class.btn-outline]="filter()!=='pending'"
              (click)="setFilter('pending')">
        <i class="fas fa-clock"></i> {{ 'admin.payment.pending' | translate }}
      </button>
      <button class="btn btn-sm" [class.btn-success]="filter()==='paid'" [class.btn-outline]="filter()!=='paid'"
              (click)="setFilter('paid')">
        <i class="fas fa-check"></i> {{ 'admin.payment.paid' | translate }}
      </button>
      <button class="btn btn-sm" [class.btn-danger]="filter()==='failed'" [class.btn-outline]="filter()!=='failed'"
              (click)="setFilter('failed')">
        <i class="fas fa-times"></i> {{ 'admin.payment.failed' | translate }}
      </button>
    </div>

    @if (loading()) {
      <div class="text-center" style="padding:3rem;">
        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
      </div>
    } @else {
      <div class="admin-table-wrapper">
        <div class="admin-table-header">
          <h3>{{ bookings().length }} {{ 'admin.records' | translate }}</h3>
        </div>
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>{{ 'admin.booking.guest' | translate }}</th>
                <th>{{ 'admin.booking.room' | translate }}</th>
                <th>{{ 'admin.booking.amount' | translate }}</th>
                <th>{{ 'admin.payment.method' | translate }}</th>
                <th>{{ 'admin.payment.status' | translate }}</th>
                <th>{{ 'admin.booking.actions' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (b of bookings(); track b._id) {
                <tr>
                  <td>
                    <strong>{{ b.guestName }}</strong><br>
                    <span style="font-size:0.78rem;color:var(--text-secondary);">{{ b.guestEmail }}</span>
                  </td>
                  <td>{{ getRoomName(b) }}</td>
                  <td><strong>&euro;{{ b.totalPrice }}</strong></td>
                  <td>
                    <span style="display:flex;align-items:center;gap:0.35rem;">
                      @if (b.paymentMethod === 'paypal') { <i class="fab fa-paypal" style="color:#003087;"></i> PayPal }
                      @if (b.paymentMethod === 'iban') { <i class="fas fa-university" style="color:var(--primary);"></i> IBAN }
                      @if (b.paymentMethod === 'card') { <i class="fas fa-credit-card" style="color:var(--accent);"></i> Card }
                      @if (b.paymentMethod === 'hotel' || !b.paymentMethod) { <i class="fas fa-hotel"></i> At Hotel }
                    </span>
                  </td>
                  <td>
                    <span class="badge"
                          [style.background]="b.paymentStatus === 'paid' ? 'var(--success,#28a745)' :
                                             b.paymentStatus === 'failed' ? 'var(--danger,#dc3545)' : 'var(--warning,#ffc107)'"
                          [style.color]="b.paymentStatus === 'pending' ? '#333' : 'white'"
                          style="padding:0.25rem 0.6rem;border-radius:var(--radius-sm);font-size:0.78rem;font-weight:600;">
                      {{ b.paymentStatus || 'pending' }}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:0.3rem;">
                      <!-- Confirm IBAN payment -->
                      @if (b.paymentMethod === 'iban' && b.paymentStatus !== 'paid') {
                        <button class="btn btn-sm btn-success" (click)="confirmIban(b)" title="Confirm IBAN Payment">
                          <i class="fas fa-check"></i> Confirm IBAN
                        </button>
                      }
                      <!-- View transaction details -->
                      @if (detailsId() === b._id) {
                        <div style="font-size:0.75rem;color:var(--text-secondary);background:var(--bg-secondary);padding:0.5rem;border-radius:var(--radius-sm);max-width:240px;">
                          @if (b.paymentDetails) {
                            @for (entry of objectEntries(b.paymentDetails); track entry[0]) {
                              <div><strong>{{ entry[0] }}:</strong> {{ entry[1] }}</div>
                            }
                          } @else {
                            <em>No details</em>
                          }
                          <button class="btn btn-sm btn-outline" style="margin-top:0.3rem;" (click)="detailsId.set('')">
                            <i class="fas fa-times"></i>
                          </button>
                        </div>
                      } @else {
                        <button class="btn btn-sm btn-outline" (click)="detailsId.set(b._id)" title="View Details">
                          <i class="fas fa-info-circle"></i>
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
export class PaymentsManagementComponent implements OnInit {
  private service = inject(PaymentsService);

  loading   = signal(true);
  bookings  = signal<Booking[]>([]);
  filter    = signal('');
  detailsId = signal('');

  ngOnInit() {
    this.load();
  }

  setFilter(status: string) {
    this.filter.set(status);
    this.load();
  }

  load() {
    this.loading.set(true);
    const f = this.filter();
    this.service.getAdminPayments(f || undefined).subscribe({
      next: (data) => {
        this.bookings.set(Array.isArray(data) ? data : []);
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

  confirmIban(b: Booking) {
    this.service.confirmIban(b._id).subscribe({
      next: (updated) => {
        this.bookings.update(list =>
          list.map(x => x._id === b._id ? { ...x, paymentStatus: updated.paymentStatus } : x),
        );
      },
    });
  }

  objectEntries(obj: Record<string, any>): [string, any][] {
    return Object.entries(obj);
  }
}
