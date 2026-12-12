import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BookingsService } from '../../core/services/bookings.service';
import { RoomsService } from '../../core/services/rooms.service';
import { AuthService } from '../../core/services/auth.service';
import { PaymentsService } from '../../core/services/payments.service';
import { Room, IbanDetails, PaymentMethod, Booking } from '../../shared/models/models';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslateModule, SlicePipe],
  template: `
    <div class="page-header">
      <h1>{{ 'booking.title' | translate }}</h1>
      <p>{{ 'booking.subtitle' | translate }}</p>
    </div>

    <section class="section">
      <div class="section-container" style="max-width:900px;">

        <!-- Steps indicator -->
        <div class="booking-steps">
          <div class="booking-step" [class.active]="step()===1" [class.completed]="step()>1">
            <span class="booking-step-num">1</span>
            <span>{{ 'booking.step1' | translate }}</span>
          </div>
          <div class="booking-step" [class.active]="step()===2" [class.completed]="step()>2">
            <span class="booking-step-num">2</span>
            <span>{{ 'booking.step2' | translate }}</span>
          </div>
          <div class="booking-step" [class.active]="step()===3" [class.completed]="step()>3">
            <span class="booking-step-num">3</span>
            <span>{{ 'booking.stepPayment' | translate }}</span>
          </div>
          <div class="booking-step" [class.active]="step()===4" [class.completed]="step()>4">
            <span class="booking-step-num">4</span>
            <span>{{ 'booking.step3' | translate }}</span>
          </div>
        </div>

        <!-- ── STEP 1: Dates + Room ── -->
        @if (step() === 1) {
          <div style="background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <div class="form-row" style="grid-template-columns:1fr 1fr 1fr;">
              <div class="form-group">
                <label class="form-label">{{ 'booking.checkIn' | translate }} *</label>
                <input type="date" class="form-control" [min]="today"
                       [value]="checkIn()" (change)="checkIn.set($any($event.target).value); calcNights()">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'booking.checkOut' | translate }} *</label>
                <input type="date" class="form-control" [min]="tomorrow"
                       [value]="checkOut()" (change)="checkOut.set($any($event.target).value); calcNights()">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'booking.guests' | translate }} *</label>
                <select class="form-control" [value]="guestCount()"
                        (change)="guestCount.set(+$any($event.target).value)">
                  <option value="1">1</option>
                  <option value="2" selected>2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>
              </div>
            </div>

            @if (loadingRooms()) {
              <div class="text-center" style="padding:2rem;">
                <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
              </div>
            } @else {
              <h3 style="margin-bottom:1rem;">{{ 'booking.selectRoom' | translate }} *</h3>
              @for (room of rooms(); track room._id) {
                <div class="booking-room-option" [class.selected]="selectedRoomId() === room._id"
                     (click)="selectedRoomId.set(room._id)">
                  <img [src]="room.images[0] || '/assets/img/placeholder.svg'"
                       [alt]="room.name" width="120" height="90" loading="lazy" decoding="async" style="width:120px;height:90px;object-fit:cover;border-radius:var(--radius-md);flex-shrink:0;">
                  <div style="flex:1;padding:0 1rem;">
                    <h4 style="margin-bottom:0.3rem;">{{ room.name }}</h4>
                    <div style="display:flex;gap:1rem;color:var(--text-secondary);font-size:0.85rem;margin-bottom:0.3rem;">
                      <span><i class="fas fa-user-friends"></i> {{ room.capacity }} {{ 'hotel.guests' | translate }}</span>
                    </div>
                    <p style="font-size:0.85rem;color:var(--text-secondary);">{{ room.description | slice:0:100 }}...</p>
                  </div>
                  <div style="text-align:right;flex-shrink:0;">
                    <div style="font-family:var(--font-heading);font-size:1.4rem;color:var(--primary);font-weight:700;">
                      &euro;{{ room.pricePerNight }}
                    </div>
                    <div style="font-size:0.8rem;color:var(--text-secondary);">
                      {{ 'hotel.perNight' | translate }}
                    </div>
                  </div>
                </div>
              }
            }

            @if (step1Error()) {
              <p style="color:var(--danger);font-size:0.9rem;margin-top:1rem;">
                <i class="fas fa-exclamation-circle"></i> {{ step1Error() }}
              </p>
            }
            <div style="text-align:right;margin-top:1.5rem;">
              <button class="btn btn-primary btn-lg" (click)="goStep2()">
                {{ 'booking.next' | translate }} <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        }

        <!-- ── STEP 2: Guest details ── -->
        @if (step() === 2) {
          <div style="background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <h3 style="margin-bottom:1.5rem;">{{ 'booking.yourDetails' | translate }}</h3>
            <form [formGroup]="guestForm">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">{{ 'booking.fullName' | translate }} *</label>
                  <input formControlName="guestName" type="text" class="form-control"
                         [class.error]="guestForm.get('guestName')!.invalid && guestForm.get('guestName')!.touched">
                </div>
                <div class="form-group">
                  <label class="form-label">{{ 'booking.email' | translate }} *</label>
                  <input formControlName="guestEmail" type="email" class="form-control"
                         [class.error]="guestForm.get('guestEmail')!.invalid && guestForm.get('guestEmail')!.touched">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">{{ 'booking.phone' | translate }}</label>
                  <input formControlName="guestPhone" type="tel" class="form-control">
                </div>
                <div class="form-group">
                  <label class="form-label">{{ 'booking.guests' | translate }}</label>
                  <input type="text" class="form-control" [value]="guestCount()" disabled>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'booking.notes' | translate }}</label>
                <textarea formControlName="specialRequests" class="form-control" rows="3"
                          [placeholder]="'booking.notesPlaceholder' | translate"></textarea>
              </div>
            </form>

            <!-- Summary -->
            <div class="booking-summary" style="margin-top:1.5rem;">
              <h4 style="margin-bottom:1rem;">{{ 'booking.summary' | translate }}</h4>
              <div class="booking-summary-row">
                <span>{{ 'booking.room' | translate }}</span>
                <span>{{ selectedRoom()?.name }}</span>
              </div>
              <div class="booking-summary-row">
                <span>{{ 'booking.checkIn' | translate }}</span>
                <span>{{ checkIn() }}</span>
              </div>
              <div class="booking-summary-row">
                <span>{{ 'booking.checkOut' | translate }}</span>
                <span>{{ checkOut() }}</span>
              </div>
              <div class="booking-summary-row">
                <span>{{ 'booking.nights' | translate }}</span>
                <span>{{ nights() }}</span>
              </div>
              <div class="booking-summary-row" style="font-weight:700;font-size:1.05rem;">
                <span>{{ 'booking.total' | translate }}</span>
                <span>&euro;{{ totalPrice() }}</span>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;margin-top:1.5rem;">
              <button class="btn btn-outline" (click)="step.set(1)">
                <i class="fas fa-arrow-left"></i> {{ 'booking.back' | translate }}
              </button>
              <button class="btn btn-primary btn-lg" (click)="goStep3()">
                {{ 'booking.next' | translate }} <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        }

        <!-- ── STEP 3: Payment method ── -->
        @if (step() === 3) {
          <div style="background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <h3 style="margin-bottom:0.5rem;">{{ 'booking.choosePayment' | translate }}</h3>
            <p style="color:var(--text-secondary);margin-bottom:1.5rem;font-size:0.9rem;">
              {{ 'booking.paymentSubtitle' | translate }}
            </p>

            <!-- Payment method cards -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.5rem;">

              <!-- PayPal -->
              <div class="payment-option" [class.selected]="paymentMethod() === 'paypal'"
                   (click)="paymentMethod.set('paypal')">
                <i class="fab fa-paypal" style="font-size:1.8rem;color:#003087;margin-bottom:0.5rem;display:block;"></i>
                <strong>PayPal</strong>
                <p style="font-size:0.8rem;color:var(--text-secondary);margin:0.3rem 0 0;">
                  {{ 'booking.paypalDesc' | translate }}
                </p>
              </div>

              <!-- IBAN -->
              <div class="payment-option" [class.selected]="paymentMethod() === 'iban'"
                   (click)="selectIban()">
                <i class="fas fa-university" style="font-size:1.8rem;color:var(--primary);margin-bottom:0.5rem;display:block;"></i>
                <strong>{{ 'booking.bankTransfer' | translate }}</strong>
                <p style="font-size:0.8rem;color:var(--text-secondary);margin:0.3rem 0 0;">
                  {{ 'booking.ibanDesc' | translate }}
                </p>
              </div>

              <!-- Card -->
              <div class="payment-option" [class.selected]="paymentMethod() === 'card'"
                   (click)="paymentMethod.set('card')">
                <i class="fas fa-credit-card" style="font-size:1.8rem;color:var(--accent);margin-bottom:0.5rem;display:block;"></i>
                <strong>{{ 'booking.card' | translate }}</strong>
                <p style="font-size:0.8rem;color:var(--text-secondary);margin:0.3rem 0 0;">
                  {{ 'booking.cardDesc' | translate }}
                </p>
              </div>

              <!-- Pay at Hotel -->
              <div class="payment-option" [class.selected]="paymentMethod() === 'hotel'"
                   (click)="paymentMethod.set('hotel')">
                <i class="fas fa-hotel" style="font-size:1.8rem;color:var(--success, #28a745);margin-bottom:0.5rem;display:block;"></i>
                <strong>{{ 'booking.payAtHotel' | translate }}</strong>
                <p style="font-size:0.8rem;color:var(--text-secondary);margin:0.3rem 0 0;">
                  {{ 'booking.payAtHotelDesc' | translate }}
                </p>
              </div>
            </div>

            <!-- IBAN details panel -->
            @if (paymentMethod() === 'iban' && ibanDetails()) {
              <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.25rem;margin-bottom:1.5rem;border-left:4px solid var(--primary);">
                <h4 style="margin-bottom:1rem;"><i class="fas fa-info-circle"></i> {{ 'booking.bankDetails' | translate }}</h4>
                <div style="display:grid;gap:0.5rem;font-size:0.92rem;">
                  <div style="display:flex;justify-content:space-between;">
                    <span style="color:var(--text-secondary);">{{ 'booking.bankName' | translate }}</span>
                    <strong>{{ ibanDetails()!.bankName }}</strong>
                  </div>
                  <div style="display:flex;justify-content:space-between;">
                    <span style="color:var(--text-secondary);">IBAN</span>
                    <strong style="font-family:monospace;">{{ ibanDetails()!.iban }}</strong>
                  </div>
                  <div style="display:flex;justify-content:space-between;">
                    <span style="color:var(--text-secondary);">SWIFT/BIC</span>
                    <strong style="font-family:monospace;">{{ ibanDetails()!.swift }}</strong>
                  </div>
                  <div style="display:flex;justify-content:space-between;">
                    <span style="color:var(--text-secondary);">{{ 'booking.accountHolder' | translate }}</span>
                    <strong>{{ ibanDetails()!.accountHolder }}</strong>
                  </div>
                </div>
                <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:0.75rem;padding-top:0.75rem;border-top:1px solid var(--border);">
                  <i class="fas fa-exclamation-triangle" style="color:var(--warning, #ffc107);"></i>
                  {{ ibanDetails()!.instructions }}
                </p>
              </div>
            }

            <!-- Card info -->
            @if (paymentMethod() === 'card') {
              <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.25rem;margin-bottom:1.5rem;border-left:4px solid var(--accent);">
                <p style="font-size:0.9rem;color:var(--text-secondary);margin:0;">
                  <i class="fas fa-lock" style="color:var(--accent);"></i>
                  {{ 'booking.cardSecureInfo' | translate }}
                </p>
              </div>
            }

            <!-- Pay at hotel info -->
            @if (paymentMethod() === 'hotel') {
              <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.25rem;margin-bottom:1.5rem;border-left:4px solid var(--success, #28a745);">
                <p style="font-size:0.9rem;color:var(--text-secondary);margin:0;">
                  <i class="fas fa-check-circle" style="color:var(--success, #28a745);"></i>
                  {{ 'booking.payAtHotelInfo' | translate }}
                </p>
              </div>
            }

            <div style="display:flex;justify-content:space-between;margin-top:1rem;">
              <button class="btn btn-outline" (click)="step.set(2)">
                <i class="fas fa-arrow-left"></i> {{ 'booking.back' | translate }}
              </button>
              <button class="btn btn-primary btn-lg" (click)="step.set(4)">
                {{ 'booking.next' | translate }} <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        }

        <!-- ── STEP 4: Confirm ── -->
        @if (step() === 4 && !success()) {
          <div style="background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
            <h3 style="margin-bottom:1.5rem;">{{ 'booking.summary' | translate }}</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:2rem;">
              <div>
                <h4 style="color:var(--text-secondary);font-size:0.85rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:1rem;">
                  {{ 'booking.room' | translate }}
                </h4>
                <div style="display:flex;gap:1rem;align-items:center;margin-bottom:1.5rem;">
                  <img [src]="selectedRoom()?.images?.[0] || '/assets/img/placeholder.svg'" alt="" width="100" height="70" decoding="async"
                       style="width:100px;height:70px;object-fit:cover;border-radius:var(--radius-md);">
                  <div>
                    <h4>{{ selectedRoom()?.name }}</h4>
                    <p style="font-size:0.85rem;color:var(--text-secondary);">
                      &euro;{{ selectedRoom()?.pricePerNight }} {{ 'hotel.perNight' | translate }}
                    </p>
                  </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                  <div>
                    <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">{{ 'booking.checkIn' | translate }}</p>
                    <p style="font-weight:600;">{{ checkIn() }}</p>
                  </div>
                  <div>
                    <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">{{ 'booking.checkOut' | translate }}</p>
                    <p style="font-weight:600;">{{ checkOut() }}</p>
                  </div>
                  <div>
                    <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">{{ 'booking.nights' | translate }}</p>
                    <p style="font-weight:600;">{{ nights() }}</p>
                  </div>
                  <div>
                    <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.2rem;">{{ 'booking.guests' | translate }}</p>
                    <p style="font-weight:600;">{{ guestCount() }}</p>
                  </div>
                </div>
              </div>
              <div>
                <h4 style="color:var(--text-secondary);font-size:0.85rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:1rem;">
                  {{ 'booking.yourDetails' | translate }}
                </h4>
                <p style="margin-bottom:0.5rem;"><strong>{{ guestForm.value.guestName }}</strong></p>
                <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:0.3rem;">
                  <i class="fas fa-envelope" style="width:16px;"></i> {{ guestForm.value.guestEmail }}
                </p>
                @if (guestForm.value.guestPhone) {
                  <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:0.3rem;">
                    <i class="fas fa-phone" style="width:16px;"></i> {{ guestForm.value.guestPhone }}
                  </p>
                }
                @if (guestForm.value.specialRequests) {
                  <p style="font-size:0.9rem;color:var(--text-secondary);margin-top:1rem;">
                    <strong>{{ 'booking.notes' | translate }}:</strong> {{ guestForm.value.specialRequests }}
                  </p>
                }
                <div style="margin-top:1rem;padding:0.75rem;background:var(--bg-secondary);border-radius:var(--radius-md);">
                  <p style="font-size:0.85rem;color:var(--text-secondary);margin:0 0 0.25rem;">{{ 'booking.paymentMethod' | translate }}</p>
                  <strong style="text-transform:capitalize;">
                    @if (paymentMethod() === 'paypal') { <i class="fab fa-paypal"></i> PayPal }
                    @if (paymentMethod() === 'iban') { <i class="fas fa-university"></i> {{ 'booking.bankTransfer' | translate }} }
                    @if (paymentMethod() === 'card') { <i class="fas fa-credit-card"></i> {{ 'booking.card' | translate }} }
                    @if (paymentMethod() === 'hotel') { <i class="fas fa-hotel"></i> {{ 'booking.payAtHotel' | translate }} }
                  </strong>
                </div>
              </div>
            </div>

            <div class="booking-summary" style="margin-top:1.5rem;">
              <div class="booking-summary-row">
                <span>{{ nights() }} {{ 'booking.nights' | translate }} x &euro;{{ selectedRoom()?.pricePerNight }}</span>
                <span>&euro;{{ totalPrice() }}</span>
              </div>
              <div class="booking-summary-row" style="font-weight:700;font-size:1.1rem;">
                <span>{{ 'booking.total' | translate }}</span>
                <span>&euro;{{ totalPrice() }}</span>
              </div>
            </div>

            @if (bookingError()) {
              <p style="color:var(--danger);font-size:0.9rem;margin-top:1rem;">
                <i class="fas fa-exclamation-circle"></i> {{ bookingError() }}
              </p>
            }

            <div style="display:flex;justify-content:space-between;margin-top:1.5rem;">
              <button class="btn btn-outline" (click)="step.set(3)" [disabled]="submitting()">
                <i class="fas fa-arrow-left"></i> {{ 'booking.back' | translate }}
              </button>
              <button class="btn btn-accent btn-lg" (click)="confirmBooking()" [disabled]="submitting()">
                @if (submitting()) {
                  <i class="fas fa-spinner fa-spin"></i>
                } @else {
                  <i class="fas fa-check"></i>
                }
                {{ 'booking.confirm' | translate }}
              </button>
            </div>
          </div>
        }

        <!-- ── SUCCESS ── -->
        @if (success()) {
          <div class="success-state">
            <div class="success-icon"><i class="fas fa-check"></i></div>
            <h2>{{ 'booking.success' | translate }}</h2>
            <p>{{ 'booking.successText' | translate }}</p>

            @if (paymentMethod() === 'iban' && ibanDetails()) {
              <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.25rem;text-align:left;max-width:440px;margin:1.5rem auto 0;">
                <h4 style="margin-bottom:0.75rem;"><i class="fas fa-university"></i> {{ 'booking.bankDetails' | translate }}</h4>
                <p style="font-size:0.85rem;margin-bottom:0.4rem;"><strong>IBAN:</strong> <span style="font-family:monospace;">{{ ibanDetails()!.iban }}</span></p>
                <p style="font-size:0.85rem;margin-bottom:0.4rem;"><strong>SWIFT:</strong> <span style="font-family:monospace;">{{ ibanDetails()!.swift }}</span></p>
                <p style="font-size:0.85rem;margin-bottom:0.4rem;"><strong>{{ 'booking.accountHolder' | translate }}:</strong> {{ ibanDetails()!.accountHolder }}</p>
                <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:0.75rem;">
                  <i class="fas fa-exclamation-triangle" style="color:var(--warning, #ffc107);"></i>
                  {{ ibanDetails()!.instructions }}
                </p>
              </div>
            }

            <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;margin-top:1.5rem;">
              <a routerLink="/" class="btn btn-primary">
                <i class="fas fa-home"></i> Home
              </a>
              <a routerLink="/hotel" class="btn btn-outline">
                <i class="fas fa-door-open"></i> {{ 'home.roomsCta' | translate }}
              </a>
            </div>
          </div>
        }

      </div>
    </section>
  `,
  styles: [`
    .booking-room-option {
      display: flex;
      align-items: center;
      padding: 1rem;
      border: 2px solid var(--border);
      border-radius: var(--radius-md);
      margin-bottom: 0.8rem;
      cursor: pointer;
      transition: var(--transition-fast);
    }
    .booking-room-option:hover { border-color: var(--primary-light); background: var(--bg-secondary); }
    .booking-room-option.selected { border-color: var(--accent); background: rgba(212,175,55,0.05); }

    .payment-option {
      border: 2px solid var(--border);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      cursor: pointer;
      transition: var(--transition-fast);
      text-align: center;
    }
    .payment-option:hover { border-color: var(--primary-light); background: var(--bg-secondary); }
    .payment-option.selected { border-color: var(--accent); background: rgba(212,175,55,0.05); }
  `],
})
export class BookingComponent implements OnInit {
  private bookingsService = inject(BookingsService);
  private roomsService    = inject(RoomsService);
  private auth            = inject(AuthService);
  private paymentsService = inject(PaymentsService);
  private route           = inject(ActivatedRoute);
  private router          = inject(Router);
  private fb              = inject(FormBuilder);

  step            = signal(1);
  rooms           = signal<Room[]>([]);
  loadingRooms    = signal(true);
  selectedRoomId  = signal('');
  checkIn         = signal('');
  checkOut        = signal('');
  guestCount      = signal(2);
  nights          = signal(0);
  success         = signal(false);
  submitting      = signal(false);
  step1Error      = signal('');
  bookingError    = signal('');
  paymentMethod   = signal<PaymentMethod>('hotel');
  ibanDetails     = signal<IbanDetails | null>(null);
  createdBooking  = signal<Booking | null>(null);

  today    = new Date().toISOString().split('T')[0];
  tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  selectedRoom = computed(() => this.rooms().find(r => r._id === this.selectedRoomId()));
  totalPrice   = computed(() => this.nights() * (this.selectedRoom()?.pricePerNight ?? 0));

  guestForm = this.fb.group({
    guestName:       ['', Validators.required],
    guestEmail:      ['', [Validators.required, Validators.email]],
    guestPhone:      [''],
    specialRequests: [''],
  });

  ngOnInit() {
    const user = this.auth.currentUser();
    if (user) {
      this.guestForm.patchValue({ guestName: user.name, guestEmail: user.email });
    }
    const roomParam = this.route.snapshot.queryParamMap.get('room') || '';
    if (roomParam) this.selectedRoomId.set(roomParam);

    this.roomsService.getAll().subscribe({
      next: (data: any) => {
        const list: Room[] = Array.isArray(data) ? data : (data?.data ?? []);
        this.rooms.set(list.filter(r => r.isAvailable));
        this.loadingRooms.set(false);
      },
      error: () => this.loadingRooms.set(false),
    });
  }

  calcNights() {
    const ci = this.checkIn();
    const co = this.checkOut();
    if (ci && co && ci < co) {
      const diff = (new Date(co).getTime() - new Date(ci).getTime()) / 86400000;
      this.nights.set(Math.ceil(diff));
    } else {
      this.nights.set(0);
    }
  }

  goStep2() {
    if (!this.checkIn() || !this.checkOut() || this.checkIn() >= this.checkOut()) {
      this.step1Error.set('Seleziona date di check-in e check-out valide');
      return;
    }
    if (!this.selectedRoomId()) {
      this.step1Error.set('Seleziona una camera');
      return;
    }
    this.step1Error.set('');
    this.step.set(2);
  }

  goStep3() {
    this.guestForm.markAllAsTouched();
    if (this.guestForm.invalid) return;
    this.step.set(3);
  }

  selectIban() {
    this.paymentMethod.set('iban');
    if (!this.ibanDetails()) {
      this.paymentsService.getIbanDetails().subscribe({
        next: (d) => this.ibanDetails.set(d),
      });
    }
  }

  confirmBooking() {
    this.submitting.set(true);
    this.bookingError.set('');
    const v = this.guestForm.value;
    this.bookingsService.create({
      roomId:          this.selectedRoomId(),
      guestName:       v.guestName!,
      guestEmail:      v.guestEmail!,
      guestPhone:      v.guestPhone || undefined,
      checkIn:         this.checkIn(),
      checkOut:        this.checkOut(),
      numberOfGuests:  this.guestCount(),
      specialRequests: v.specialRequests || undefined,
      paymentMethod:   this.paymentMethod(),
    }).subscribe({
      next: (booking) => {
        this.createdBooking.set(booking);
        this.submitting.set(false);

        const method = this.paymentMethod();

        if (method === 'hotel' || method === 'iban') {
          this.success.set(true);
          return;
        }

        if (method === 'paypal') {
          this.paymentsService.createPaypalOrder(booking._id).subscribe({
            next: (res) => {
              if (res.approvalUrl) {
                window.location.href = res.approvalUrl;
              } else {
                this.success.set(true);
              }
            },
            error: () => {
              // Booking created but PayPal failed — show success anyway
              this.success.set(true);
            },
          });
          return;
        }

        if (method === 'card') {
          this.paymentsService.createCardPaymentIntent(booking._id).subscribe({
            next: (res) => {
              // Store clientSecret for Stripe.js and redirect to payment page
              sessionStorage.setItem('stripe_client_secret', res.clientSecret);
              sessionStorage.setItem('booking_id', booking._id);
              this.router.navigate(['/payments/card']);
            },
            error: () => {
              // Stripe not configured — show success with pending status
              this.success.set(true);
            },
          });
          return;
        }

        this.success.set(true);
      },
      error: (err) => {
        this.bookingError.set(err?.error?.message || 'Errore durante la prenotazione');
        this.submitting.set(false);
      },
    });
  }
}
