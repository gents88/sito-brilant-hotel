import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TitleCasePipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BookingsService } from '../../core/services/bookings.service';
import { RoomsService } from '../../core/services/rooms.service';
import { AuthService } from '../../core/services/auth.service';
import { Room, Booking } from '../../shared/models/models';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslateModule, TitleCasePipe, DatePipe],
  template: `
    <div class="page-header">
      <h1>{{ 'booking.title' | translate }}</h1>
      <p>{{ 'booking.subtitle' | translate }}</p>
    </div>

    <div class="booking-container">
      <div class="booking-form-wrap">
        @if (success()) {
          <div class="success-card">
            <div class="success-icon">🎉</div>
            <h2>{{ 'booking.success_title' | translate }}</h2>
            <p>{{ 'booking.success_desc' | translate }}</p>
            <div class="booking-summary">
              <div>{{ 'booking.total' | translate }}: <strong>€{{ newBooking()?.totalPrice }}</strong></div>
              <div>{{ 'booking.status' | translate }}: <span class="status-pending">{{ 'booking.status_pending' | translate }}</span></div>
            </div>
            <a routerLink="/hotel" class="btn-primary">{{ 'booking.browse_more' | translate }}</a>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" class="booking-form">
            <!-- Room selector -->
            <div class="form-section">
              <h3>{{ 'booking.room_section' | translate }}</h3>
              <div class="form-group">
                <label>{{ 'booking.select_room' | translate }} *</label>
                <select formControlName="roomId" (change)="onRoomChange()">
                  <option value="">{{ 'booking.choose_room' | translate }}</option>
                  @for (room of rooms(); track room._id) {
                    <option [value]="room._id">{{ room.name }} — €{{ room.pricePerNight }}/notte (max {{ room.capacity }})</option>
                  }
                </select>
              </div>

              @if (selectedRoom()) {
                <div class="selected-room-info">
                  <span>{{ selectedRoom()!.type | titlecase }}</span>
                  <span>👥 max {{ selectedRoom()!.capacity }}</span>
                  <span class="price-badge">€{{ selectedRoom()!.pricePerNight }}/notte</span>
                </div>
              }
            </div>

            <!-- Dates -->
            <div class="form-section">
              <h3>{{ 'booking.dates_section' | translate }}</h3>
              <div class="form-grid">
                <div class="form-group">
                  <label>{{ 'form.check_in' | translate }} *</label>
                  <input formControlName="checkIn" type="date" [min]="today" (change)="calcTotal()" />
                </div>
                <div class="form-group">
                  <label>{{ 'form.check_out' | translate }} *</label>
                  <input formControlName="checkOut" type="date" [min]="tomorrow" (change)="calcTotal()" />
                </div>
              </div>
              @if (nights() > 0) {
                <div class="nights-info">
                  {{ nights() }} {{ 'booking.nights' | translate }} × €{{ selectedRoom()?.pricePerNight || 0 }} = <strong>€{{ totalPrice() }}</strong>
                </div>
              }
            </div>

            <!-- Guest info -->
            <div class="form-section">
              <h3>{{ 'booking.guest_section' | translate }}</h3>
              <div class="form-grid">
                <div class="form-group">
                  <label>{{ 'form.name' | translate }} *</label>
                  <input formControlName="guestName" type="text" [placeholder]="'form.name_ph' | translate" />
                </div>
                <div class="form-group">
                  <label>{{ 'form.email' | translate }} *</label>
                  <input formControlName="guestEmail" type="email" [placeholder]="'form.email_ph' | translate" />
                </div>
                <div class="form-group">
                  <label>{{ 'form.phone' | translate }}</label>
                  <input formControlName="guestPhone" type="tel" />
                </div>
                <div class="form-group">
                  <label>{{ 'form.guests' | translate }} *</label>
                  <input formControlName="numberOfGuests" type="number" min="1" />
                </div>
              </div>
              <div class="form-group">
                <label>{{ 'form.special_requests' | translate }}</label>
                <textarea formControlName="specialRequests" rows="3" [placeholder]="'form.special_ph' | translate"></textarea>
              </div>
            </div>

            <!-- Summary & Submit -->
            <div class="booking-summary-bar">
              <div class="summary-total">
                <span>{{ 'booking.total' | translate }}:</span>
                <strong>€{{ totalPrice() }}</strong>
              </div>
              <button type="submit" class="btn-submit" [disabled]="form.invalid || submitting()">
                @if (submitting()) { ⏳ } @else { ✅ }
                {{ 'booking.confirm' | translate }}
              </button>
            </div>

            @if (error()) {
              <div class="error-msg">⚠️ {{ error() }}</div>
            }
          </form>
        }
      </div>

      <!-- My bookings sidebar -->
      @if (auth.isAuthenticated() && myBookings().length) {
        <div class="my-bookings">
          <h3>{{ 'booking.my_bookings' | translate }}</h3>
          @for (b of myBookings(); track b._id) {
            <div class="booking-item">
              <div class="booking-room">{{ getRoomName(b) }}</div>
              <div class="booking-dates">
                {{ b.checkIn | date:'dd/MM/yy' }} → {{ b.checkOut | date:'dd/MM/yy' }}
              </div>
              <div class="booking-meta">
                <span>€{{ b.totalPrice }}</span>
                <span class="status" [class]="'status-' + b.status">{{ b.status }}</span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header {
      background: linear-gradient(135deg, #0f141e, #1a2035);
      text-align: center;
      padding: 5rem 1.5rem 3rem;
      border-bottom: 1px solid rgba(212,175,55,0.15);
    }
    .page-header h1 { font-family: 'Playfair Display', serif; color: #fff; font-size: 2.5rem; margin: 0 0 0.5rem; }
    .page-header p { color: #888; }
    .booking-container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 3rem 1.5rem 5rem;
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 3rem;
      align-items: start;
    }
    .booking-form { display: flex; flex-direction: column; gap: 1.5rem; }
    .form-section {
      background: #131825;
      border: 1px solid rgba(212,175,55,0.1);
      border-radius: 12px;
      padding: 1.5rem;
    }
    .form-section h3 { color: #d4af37; margin: 0 0 1.25rem; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { color: #aaa; font-size: 0.85rem; }
    .form-group input, .form-group select, .form-group textarea {
      background: #0f141e;
      border: 1px solid rgba(212,175,55,0.15);
      border-radius: 8px;
      padding: 0.7rem 1rem;
      color: #e0e0e0;
      font-size: 0.9rem;
      transition: border-color 0.2s;
    }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
      outline: none;
      border-color: rgba(212,175,55,0.5);
    }
    .form-group textarea { resize: vertical; }
    .selected-room-info {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 0.75rem;
      padding: 0.75rem;
      background: rgba(212,175,55,0.05);
      border-radius: 8px;
      border: 1px solid rgba(212,175,55,0.15);
      color: #aaa;
      font-size: 0.875rem;
    }
    .price-badge { color: #d4af37; font-weight: 700; margin-left: auto; }
    .nights-info {
      margin-top: 0.75rem;
      padding: 0.75rem;
      background: rgba(212,175,55,0.06);
      border-radius: 8px;
      color: #aaa;
      font-size: 0.9rem;
    }
    .nights-info strong { color: #d4af37; font-size: 1.1rem; }
    .booking-summary-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #131825;
      border: 1px solid rgba(212,175,55,0.2);
      border-radius: 12px;
      padding: 1.25rem 1.5rem;
    }
    .summary-total { color: #aaa; font-size: 0.9rem; }
    .summary-total strong { color: #d4af37; font-size: 1.5rem; display: block; }
    .btn-submit {
      padding: 0.9rem 2.5rem;
      background: #d4af37;
      color: #0f141e;
      border: none;
      border-radius: 8px;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      transition: background 0.2s;
    }
    .btn-submit:hover:not(:disabled) { background: #c9a227; }
    .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
    .error-msg { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.3); color: #e74c3c; padding: 1rem; border-radius: 8px; }
    .success-card {
      background: #131825;
      border: 1px solid rgba(46,204,113,0.3);
      border-radius: 16px;
      padding: 3rem;
      text-align: center;
    }
    .success-icon { font-size: 3.5rem; margin-bottom: 1rem; }
    .success-card h2 { color: #2ecc71; margin: 0 0 0.75rem; }
    .success-card p { color: #888; margin-bottom: 1.5rem; }
    .booking-summary { margin: 1.5rem 0; color: #aaa; background: rgba(255,255,255,0.03); padding: 1rem; border-radius: 8px; display: flex; flex-direction: column; gap: 0.5rem; }
    .status-pending { color: #f39c12; font-weight: 600; }
    .btn-primary { display: inline-block; padding: 0.8rem 2rem; background: #d4af37; color: #0f141e; text-decoration: none; border-radius: 8px; font-weight: 700; margin-top: 1rem; }
    .my-bookings { background: #131825; border: 1px solid rgba(212,175,55,0.1); border-radius: 12px; padding: 1.5rem; }
    .my-bookings h3 { color: #d4af37; margin: 0 0 1.25rem; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .booking-item {
      padding: 0.875rem 0;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .booking-item:last-child { border-bottom: none; }
    .booking-room { color: #e0e0e0; font-size: 0.875rem; font-weight: 600; }
    .booking-dates { color: #888; font-size: 0.78rem; margin: 0.25rem 0; }
    .booking-meta { display: flex; justify-content: space-between; align-items: center; }
    .booking-meta span { color: #d4af37; font-size: 0.85rem; font-weight: 600; }
    .status { padding: 2px 8px; border-radius: 10px; font-size: 0.72rem; font-weight: 700; }
    .status-pending { background: rgba(243,156,18,0.15); color: #f39c12; }
    .status-confirmed { background: rgba(46,204,113,0.15); color: #2ecc71; }
    .status-rejected { background: rgba(231,76,60,0.15); color: #e74c3c; }
    @media (max-width: 768px) {
      .booking-container { grid-template-columns: 1fr; }
      .form-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class BookingComponent implements OnInit {
  auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private bookingsService = inject(BookingsService);
  private roomsService = inject(RoomsService);
  private route = inject(ActivatedRoute);

  rooms = signal<Room[]>([]);
  selectedRoom = signal<Room | null>(null);
  myBookings = signal<Booking[]>([]);
  submitting = signal(false);
  success = signal(false);
  error = signal('');
  newBooking = signal<Booking | null>(null);
  nights = signal(0);
  totalPrice = signal(0);

  today = new Date().toISOString().split('T')[0];
  tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  form = this.fb.group({
    roomId: ['', Validators.required],
    guestName: ['', Validators.required],
    guestEmail: ['', [Validators.required, Validators.email]],
    guestPhone: [''],
    checkIn: ['', Validators.required],
    checkOut: ['', Validators.required],
    numberOfGuests: [1, [Validators.required, Validators.min(1)]],
    specialRequests: [''],
  });

  ngOnInit() {
    const user = this.auth.currentUser();
    if (user) {
      this.form.patchValue({ guestName: user.name, guestEmail: user.email });
      this.bookingsService.getByUser(user._id).subscribe({
        next: (b) => this.myBookings.set(b),
        error: () => {},
      });
    }

    this.roomsService.getAll().subscribe({
      next: (rooms) => {
        this.rooms.set(rooms.filter((r) => r.isAvailable));
        // Pre-select room from query params
        this.route.queryParams.subscribe((params) => {
          if (params['roomId']) {
            this.form.patchValue({ roomId: params['roomId'] });
            this.onRoomChange();
          }
        });
      },
    });
  }

  onRoomChange() {
    const id = this.form.value.roomId;
    const room = this.rooms().find((r) => r._id === id) || null;
    this.selectedRoom.set(room);
    this.calcTotal();
  }

  calcTotal() {
    const { checkIn, checkOut } = this.form.value;
    const room = this.selectedRoom();
    if (!checkIn || !checkOut || !room) { this.nights.set(0); this.totalPrice.set(0); return; }
    const diff = Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
    if (diff > 0) {
      this.nights.set(diff);
      this.totalPrice.set(diff * room.pricePerNight);
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.error.set('');
    const val = this.form.value as any;
    this.bookingsService.create(val).subscribe({
      next: (booking) => {
        this.newBooking.set(booking);
        this.success.set(true);
        this.submitting.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Errore durante la prenotazione');
        this.submitting.set(false);
      },
    });
  }

  getRoomName(booking: Booking): string {
    const room = booking.roomId as any;
    return typeof room === 'object' ? room.name : 'Camera';
  }
}
