import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../../core/services/rooms.service';
import { AuthService } from '../../../core/services/auth.service';
import { Room } from '../../../shared/models/models';

@Component({
  selector: 'app-room-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslateModule],
  template: `
    <div class="page-header">
      <h1>{{ 'hotel.roomDetails' | translate }}</h1>
    </div>

    <section class="section">
      <div class="section-container">
        @if (loading()) {
          <div class="text-center" style="padding:3rem">
            <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
          </div>
        } @else if (!room()) {
          <div class="text-center" style="padding:3rem">
            <p>{{ 'common.error' | translate }}</p>
            <a routerLink="/hotel" class="btn btn-primary mt-1">← {{ 'nav.hotel' | translate }}</a>
          </div>
        } @else {
          <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:2.5rem;align-items:start">
            <!-- Left: Images + Description -->
            <div>
              <div style="border-radius:var(--radius-lg);overflow:hidden;margin-bottom:1.5rem">
                <img [src]="room()!.images[activeImg()] || '/assets/img/placeholder.svg'"
                     [alt]="room()!.name" width="800" height="400" decoding="async"
                     style="width:100%;height:400px;object-fit:cover">
              </div>

              @if ((room()!.images || []).length > 1) {
                <div style="display:flex;gap:0.5rem;margin-bottom:2rem;overflow-x:auto">
                  @for (img of room()!.images; track $index) {
                    <div style="flex:0 0 100px;border-radius:var(--radius-md);overflow:hidden;cursor:pointer"
                         [style.border]="activeImg() === $index ? '3px solid var(--accent)' : '3px solid transparent'"
                         (click)="activeImg.set($index)">
                      <img [src]="img" alt="" width="120" height="70" loading="lazy" decoding="async" style="width:100%;height:70px;object-fit:cover">
                    </div>
                  }
                </div>
              }

              <h2 style="margin-bottom:1rem">{{ 'hotel.description' | translate }}</h2>
              <p style="color:var(--text-secondary);line-height:1.8;margin-bottom:2rem">
                {{ room()!.description }}
              </p>

              <h3 style="margin-bottom:1rem">{{ 'hotel.services' | translate }}</h3>
              <div class="room-services">
                @for (s of (room()!.amenities || []); track s) {
                  <span class="room-service-tag">
                    <i class="fas fa-check"></i> {{ s }}
                  </span>
                }
              </div>
            </div>

            <!-- Right: Booking Sidebar -->
            <div style="background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow-md);position:sticky;top:calc(var(--nav-height) + 1.5rem)">
              <h3 style="margin-bottom:0.5rem">{{ room()!.name }}</h3>
              <div class="room-card-meta" style="margin-bottom:1.5rem">
                <span><i class="fas fa-user-friends"></i> {{ room()!.capacity }} {{ 'hotel.guests' | translate }}</span>
                <span><i class="fas fa-star"></i> {{ room()!.rating }}/5</span>
              </div>

              <div style="text-align:center;margin-bottom:1.5rem">
                <div style="font-family:var(--font-heading);font-size:2.5rem;color:var(--primary);font-weight:700">
                  &euro;{{ room()!.pricePerNight }}
                </div>
                <div style="color:var(--text-secondary);font-size:0.9rem">{{ 'hotel.perNight' | translate }}</div>
              </div>

              <div class="form-group">
                <label class="form-label">{{ 'booking.checkIn' | translate }}</label>
                <input type="date" class="form-control" [(ngModel)]="checkIn" [min]="today" (change)="calcPrice()">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'booking.checkOut' | translate }}</label>
                <input type="date" class="form-control" [(ngModel)]="checkOut" [min]="tomorrow" (change)="calcPrice()">
              </div>

              @if (nights() > 0) {
                <div class="booking-summary" style="margin-bottom:1rem">
                  <div class="booking-summary-row">
                    <span>&euro;{{ room()!.pricePerNight }} x {{ nights() }} notti</span>
                    <span>&euro;{{ totalPrice() }}</span>
                  </div>
                  <div class="booking-summary-row total">
                    <span>Totale</span>
                    <span>&euro;{{ totalPrice() }}</span>
                  </div>
                </div>
              }

              @if (auth.isAuthenticated()) {
                <a [routerLink]="['/prenota']"
                   [queryParams]="{ roomId: room()!._id, checkIn: checkIn, checkOut: checkOut }"
                   class="btn btn-accent btn-lg btn-block">
                  <i class="fas fa-calendar-check"></i>
                  {{ 'hotel.bookNow' | translate }}
                </a>
              } @else {
                <a routerLink="/login" class="btn btn-primary btn-lg btn-block">
                  <i class="fas fa-sign-in-alt"></i>
                  {{ 'nav.login' | translate }}
                </a>
              }

              <a routerLink="/hotel" class="btn btn-outline btn-block mt-1">
                ← {{ 'nav.hotel' | translate }}
              </a>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class RoomDetailComponent implements OnInit {
  room      = signal<Room | null>(null);
  loading   = signal(true);
  activeImg = signal(0);
  checkIn   = '';
  checkOut  = '';

  today    = new Date().toISOString().split('T')[0];
  tomorrow = (() => { const d = new Date(); d.setDate(d.getDate()+1); return d.toISOString().split('T')[0]; })();

  nights() {
    if (!this.checkIn || !this.checkOut) return 0;
    const ms = new Date(this.checkOut).getTime() - new Date(this.checkIn).getTime();
    return Math.max(0, Math.floor(ms / 86400000));
  }

  totalPrice() {
    const r = this.room();
    return r ? this.nights() * r.pricePerNight : 0;
  }

  calcPrice() { /* reactive via nights() */ }

  constructor(
    private route: ActivatedRoute,
    private roomsService: RoomsService,
    public auth: AuthService,
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.loading.set(false); return; }

    this.roomsService.getOne(id).subscribe({
      next: (data: any) => {
        this.room.set(data?.data ?? data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
