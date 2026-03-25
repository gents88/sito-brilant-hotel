import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { BookingsService } from '../../../core/services/bookings.service';
import { Booking } from '../../../shared/models/models';
import { NgClass, DatePipe } from '@angular/common';

@Component({
  selector: 'app-bookings-management',
  standalone: true,
  imports: [FormsModule, TranslateModule, NgClass, DatePipe],
  template: `
    <div class="mgmt-page">
      <div class="mgmt-header">
        <h2>📅 {{ 'admin.nav.bookings' | translate }}</h2>
      </div>

      @if (loading()) {
        <div class="loading">⏳ {{ 'admin.loading' | translate }}</div>
      } @else {
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>{{ 'admin.booking.guest' | translate }}</th>
                <th>{{ 'admin.booking.room' | translate }}</th>
                <th>{{ 'admin.booking.dates' | translate }}</th>
                <th>{{ 'admin.booking.total' | translate }}</th>
                <th>{{ 'admin.booking.status' | translate }}</th>
                <th>{{ 'admin.actions' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (b of bookings(); track b._id) {
                <tr>
                  <td>
                    <div class="guest-name">{{ b.user?.name || '—' }}</div>
                    <div class="guest-email">{{ b.user?.email || '—' }}</div>
                  </td>
                  <td>{{ getRoomName(b) }}</td>
                  <td>
                    <div class="dates">
                      <span>{{ b.checkIn | date:'dd/MM/yy' }}</span>
                      <span class="arrow">→</span>
                      <span>{{ b.checkOut | date:'dd/MM/yy' }}</span>
                    </div>
                  </td>
                  <td>€{{ b.totalPrice }}</td>
                  <td>
                    <span [ngClass]="'badge-' + b.status">{{ b.status }}</span>
                  </td>
                  <td class="actions">
                    @if (b.status === 'pending') {
                      <button class="btn-confirm" (click)="updateStatus(b._id, 'confirmed')">✅</button>
                      <button class="btn-reject" (click)="updateStatus(b._id, 'cancelled')">❌</button>
                    }
                    <button class="btn-reply" (click)="toggleReply(b._id)">💬</button>
                  </td>
                </tr>
                @if (activeReply() === b._id) {
                  <tr class="reply-row">
                    <td colspan="6">
                      <div class="reply-bar">
                        <input [(ngModel)]="replyText" placeholder="{{ 'admin.reply_placeholder' | translate }}" />
                        <button class="btn-send" (click)="sendReply(b._id)">{{ 'admin.send' | translate }}</button>
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
          @if (!bookings().length) {
            <div class="empty">{{ 'admin.no_data' | translate }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mgmt-page h2 { color: #d4af37; font-family: 'Playfair Display', serif; margin: 0; }
    .mgmt-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .loading { color: #888; padding: 3rem; text-align: center; }
    .data-table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { color: #888; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; padding: 0.75rem; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .data-table td { color: #e0e0e0; font-size: 0.875rem; padding: 0.875rem 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.03); vertical-align: top; }
    .guest-name { font-weight: 600; }
    .guest-email { color: #888; font-size: 0.8rem; }
    .dates { display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; }
    .arrow { color: #d4af37; }
    .badge-pending { padding: 2px 10px; border-radius: 10px; background: rgba(255,193,7,0.15); color: #ffc107; font-size: 0.75rem; }
    .badge-confirmed { padding: 2px 10px; border-radius: 10px; background: rgba(46,204,113,0.15); color: #2ecc71; font-size: 0.75rem; }
    .badge-cancelled { padding: 2px 10px; border-radius: 10px; background: rgba(231,76,60,0.15); color: #e74c3c; font-size: 0.75rem; }
    .badge-completed { padding: 2px 10px; border-radius: 10px; background: rgba(127,127,127,0.15); color: #aaa; font-size: 0.75rem; }
    .actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .btn-confirm, .btn-reject, .btn-reply { background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6; transition: opacity 0.2s; }
    .btn-confirm:hover, .btn-reject:hover, .btn-reply:hover { opacity: 1; }
    .reply-row td { padding: 0; }
    .reply-bar { display: flex; gap: 0.75rem; padding: 0.75rem; background: rgba(212,175,55,0.04); }
    .reply-bar input { flex: 1; background: #0f141e; border: 1px solid rgba(212,175,55,0.2); border-radius: 8px; padding: 0.6rem 1rem; color: #e0e0e0; font-size: 0.875rem; }
    .btn-send { padding: 0.6rem 1.2rem; background: #d4af37; color: #0f141e; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
    .empty { text-align: center; padding: 3rem; color: #666; }
  `],
})
export class BookingsManagementComponent implements OnInit {
  bookings = signal<Booking[]>([]);
  loading = signal(true);
  activeReply = signal<string | null>(null);
  replyText = '';

  constructor(private bookingsService: BookingsService) {}

  getRoomName(b: Booking): string {
    if (!b.room) return b.roomId as string || '—';
    if (typeof b.room === 'string') return b.room;
    return b.room.name || '—';
  }

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.loading.set(true);
    this.bookingsService.getAll().subscribe({
      next: (b) => { this.bookings.set(b); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  updateStatus(id: string, status: string) {
    this.bookingsService.updateStatus(id, status).subscribe({ next: () => this.loadBookings() });
  }

  toggleReply(id: string) {
    this.activeReply.set(this.activeReply() === id ? null : id);
    this.replyText = '';
  }

  sendReply(id: string) {
    if (!this.replyText.trim()) return;
    this.bookingsService.respond(id, this.replyText).subscribe({
      next: () => { this.toggleReply(id); this.loadBookings(); },
    });
  }
}
