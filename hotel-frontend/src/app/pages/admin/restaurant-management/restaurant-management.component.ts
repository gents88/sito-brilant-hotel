import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { Reservation } from '../../../shared/models/models';
import { NgClass, DatePipe } from '@angular/common';

@Component({
  selector: 'app-restaurant-management',
  standalone: true,
  imports: [FormsModule, TranslateModule, NgClass, DatePipe],
  template: `
    <div class="mgmt-page">
      <div class="mgmt-header">
        <h2>🍽️ {{ 'admin.nav.restaurant' | translate }}</h2>
      </div>

      @if (loading()) {
        <div class="loading">⏳ {{ 'admin.loading' | translate }}</div>
      } @else {
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>{{ 'admin.reservation.guest' | translate }}</th>
                <th>{{ 'admin.reservation.date' | translate }}</th>
                <th>{{ 'admin.reservation.time' | translate }}</th>
                <th>{{ 'admin.reservation.guests' | translate }}</th>
                <th>{{ 'admin.booking.status' | translate }}</th>
                <th>{{ 'admin.actions' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (r of reservations(); track r._id) {
                <tr>
                  <td>
                    <div class="guest-name">{{ r.user?.name || r.name || '—' }}</div>
                    <div class="guest-email">{{ r.user?.email || '—' }}</div>
                  </td>
                  <td>{{ r.date | date:'dd/MM/yyyy' }}</td>
                  <td>{{ r.time }}</td>
                  <td>👥 {{ r.guests }}</td>
                  <td>
                    <span [ngClass]="'badge-' + r.status">{{ r.status }}</span>
                  </td>
                  <td class="actions">
                    @if (r.status === 'pending') {
                      <button class="btn-confirm" (click)="updateStatus(r._id, 'confirmed')">✅</button>
                      <button class="btn-reject" (click)="updateStatus(r._id, 'cancelled')">❌</button>
                    }
                    <button class="btn-reply" (click)="toggleReply(r._id)">💬</button>
                  </td>
                </tr>
                @if (activeReply() === r._id) {
                  <tr class="reply-row">
                    <td colspan="6">
                      <div class="reply-bar">
                        <input [(ngModel)]="replyText" placeholder="{{ 'admin.reply_placeholder' | translate }}" />
                        <button class="btn-send" (click)="sendReply(r._id)">{{ 'admin.send' | translate }}</button>
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
          @if (!reservations().length) {
            <div class="empty">{{ 'admin.no_data' | translate }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mgmt-page h2 { color: #d4af37; font-family: 'Playfair Display', serif; margin: 0; }
    .mgmt-header { margin-bottom: 2rem; }
    .loading { color: #888; padding: 3rem; text-align: center; }
    .data-table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { color: #888; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; padding: 0.75rem; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .data-table td { color: #e0e0e0; font-size: 0.875rem; padding: 0.875rem 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.03); vertical-align: top; }
    .guest-name { font-weight: 600; }
    .guest-email { color: #888; font-size: 0.8rem; }
    .badge-pending { padding: 2px 10px; border-radius: 10px; background: rgba(255,193,7,0.15); color: #ffc107; font-size: 0.75rem; }
    .badge-confirmed { padding: 2px 10px; border-radius: 10px; background: rgba(46,204,113,0.15); color: #2ecc71; font-size: 0.75rem; }
    .badge-cancelled { padding: 2px 10px; border-radius: 10px; background: rgba(231,76,60,0.15); color: #e74c3c; font-size: 0.75rem; }
    .actions { display: flex; gap: 0.4rem; }
    .btn-confirm, .btn-reject, .btn-reply { background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6; transition: opacity 0.2s; }
    .btn-confirm:hover, .btn-reject:hover, .btn-reply:hover { opacity: 1; }
    .reply-row td { padding: 0; }
    .reply-bar { display: flex; gap: 0.75rem; padding: 0.75rem; background: rgba(212,175,55,0.04); }
    .reply-bar input { flex: 1; background: #0f141e; border: 1px solid rgba(212,175,55,0.2); border-radius: 8px; padding: 0.6rem 1rem; color: #e0e0e0; font-size: 0.875rem; }
    .btn-send { padding: 0.6rem 1.2rem; background: #d4af37; color: #0f141e; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
    .empty { text-align: center; padding: 3rem; color: #666; }
  `],
})
export class RestaurantManagementComponent implements OnInit {
  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  activeReply = signal<string | null>(null);
  replyText = '';

  constructor(private restaurantService: RestaurantService) {}

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    this.loading.set(true);
    this.restaurantService.getAll().subscribe({
      next: (r) => { this.reservations.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  updateStatus(id: string, status: string) {
    this.restaurantService.updateStatus(id, status).subscribe({ next: () => this.loadReservations() });
  }

  toggleReply(id: string) {
    this.activeReply.set(this.activeReply() === id ? null : id);
    this.replyText = '';
  }

  sendReply(id: string) {
    if (!this.replyText.trim()) return;
    this.restaurantService.respond(id, this.replyText).subscribe({
      next: () => { this.toggleReply(id); this.loadReservations(); },
    });
  }
}
