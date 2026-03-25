import { Component, OnInit, signal, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../../core/services/rooms.service';
import { AuthService } from '../../../core/services/auth.service';
import { Room } from '../../../shared/models/models';

@Component({
  selector: 'app-room-detail',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    @if (loading()) {
      <div class="loading-screen">
        <div class="spinner"></div>
      </div>
    } @else if (room()) {
      <div class="room-detail">
        <!-- Image gallery -->
        <div class="gallery">
          @if (room()!.images?.length) {
            <img class="main-img" [src]="room()!.images[activeImg()]" [alt]="room()!.name" />
            @if (room()!.images.length > 1) {
              <div class="thumbs">
                @for (img of room()!.images; track $index) {
                  <img
                    [src]="img"
                    [alt]="'View ' + $index"
                    [class.active]="activeImg() === $index"
                    (click)="activeImg.set($index)"
                  />
                }
              </div>
            }
          } @else {
            <div class="no-img">🛏️</div>
          }
        </div>

        <div class="detail-container">
          <div class="detail-main">
            <span class="badge-type">{{ room()!.type }}</span>
            <h1>{{ room()!.name }}</h1>
            <div class="meta-row">
              <span>👥 Max {{ room()!.capacity }} {{ 'room.guests' | translate }}</span>
              @if (room()!.rating) {
                <span>⭐ {{ room()!.rating }}/5</span>
              }
              @if (room()!.isAvailable) {
                <span class="available">✅ {{ 'room.available' | translate }}</span>
              } @else {
                <span class="not-available">❌ {{ 'room.not_available' | translate }}</span>
              }
            </div>
            <p class="description">{{ room()!.description }}</p>

            @if (room()!.amenities?.length) {
              <div class="amenities-section">
                <h3>{{ 'room.amenities' | translate }}</h3>
                <div class="amenities-grid">
                  @for (a of room()!.amenities; track a) {
                    <div class="amenity-item">✓ {{ a }}</div>
                  }
                </div>
              </div>
            }
          </div>

          <div class="booking-panel">
            <div class="price-box">
              <div class="price-value">€{{ room()!.pricePerNight }}</div>
              <div class="price-label">{{ 'room.per_night' | translate }}</div>
            </div>
            @if (room()!.isAvailable) {
              @if (auth.isAuthenticated()) {
                <a routerLink="/prenota" [queryParams]="{ roomId: room()!._id }" class="btn-book">
                  {{ 'room.book_now' | translate }}
                </a>
              } @else {
                <a routerLink="/login" class="btn-book">
                  {{ 'room.login_to_book' | translate }}
                </a>
              }
            } @else {
              <button class="btn-book disabled" disabled>
                {{ 'room.not_available' | translate }}
              </button>
            }
            <a routerLink="/hotel" class="btn-back">← {{ 'room.back' | translate }}</a>
          </div>
        </div>
      </div>
    } @else {
      <div class="not-found">
        <h2>{{ 'room.not_found' | translate }}</h2>
        <a routerLink="/hotel">← {{ 'room.back' | translate }}</a>
      </div>
    }
  `,
  styles: [`
    .loading-screen {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
    }
    .spinner {
      width: 48px;
      height: 48px;
      border: 3px solid rgba(212,175,55,0.1);
      border-top-color: #d4af37;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .gallery { background: #0a0e16; }
    .main-img { width: 100%; max-height: 500px; object-fit: cover; display: block; }
    .no-img {
      height: 350px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6rem;
      background: #131825;
    }
    .thumbs {
      display: flex;
      gap: 8px;
      padding: 1rem 1.5rem;
      overflow-x: auto;
    }
    .thumbs img {
      width: 80px;
      height: 60px;
      object-fit: cover;
      border-radius: 6px;
      border: 2px solid transparent;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .thumbs img.active { border-color: #d4af37; }
    .detail-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 3rem 1.5rem;
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 3rem;
      align-items: start;
    }
    .badge-type {
      display: inline-block;
      padding: 4px 14px;
      background: rgba(212,175,55,0.15);
      border: 1px solid rgba(212,175,55,0.4);
      color: #d4af37;
      border-radius: 20px;
      font-size: 0.8rem;
      text-transform: capitalize;
      margin-bottom: 0.75rem;
    }
    .detail-main h1 {
      font-family: 'Playfair Display', serif;
      color: #fff;
      font-size: 2rem;
      margin: 0 0 1rem;
    }
    .meta-row {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
      color: #aaa;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    .available { color: #2ecc71; }
    .not-available { color: #e74c3c; }
    .description { color: #b0b8c8; line-height: 1.8; font-size: 1rem; margin-bottom: 2rem; }
    .amenities-section h3 { color: #d4af37; margin: 0 0 1rem; font-size: 1rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .amenities-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 0.5rem;
    }
    .amenity-item {
      color: #aaa;
      font-size: 0.875rem;
      padding: 0.4rem 0;
    }
    .booking-panel {
      background: #131825;
      border: 1px solid rgba(212,175,55,0.2);
      border-radius: 16px;
      padding: 2rem;
      position: sticky;
      top: 90px;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .price-box { text-align: center; padding: 1rem 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .price-value { font-size: 2.5rem; font-weight: 700; color: #d4af37; font-family: 'Playfair Display', serif; }
    .price-label { color: #888; font-size: 0.85rem; }
    .btn-book {
      display: block;
      text-align: center;
      padding: 1rem;
      background: #d4af37;
      color: #0f141e;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 700;
      font-size: 1rem;
      transition: background 0.2s;
      border: none;
      cursor: pointer;
    }
    .btn-book:hover:not(.disabled) { background: #c9a227; }
    .btn-book.disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-back {
      display: block;
      text-align: center;
      padding: 0.75rem;
      color: #888;
      text-decoration: none;
      font-size: 0.875rem;
      transition: color 0.2s;
    }
    .btn-back:hover { color: #d4af37; }
    .not-found {
      text-align: center;
      padding: 6rem 1.5rem;
      color: #888;
    }
    .not-found h2 { color: #e0e0e0; margin-bottom: 1rem; }
    .not-found a { color: #d4af37; text-decoration: none; }
    @media (max-width: 768px) {
      .detail-container { grid-template-columns: 1fr; }
      .booking-panel { position: static; }
    }
  `],
})
export class RoomDetailComponent implements OnInit {
  id = input.required<string>();
  auth = inject(AuthService);

  loading = signal(true);
  room = signal<Room | null>(null);
  activeImg = signal(0);

  constructor(private roomsService: RoomsService) {}

  ngOnInit() {
    this.roomsService.getOne(this.id()).subscribe({
      next: (r) => {
        this.room.set(r);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
