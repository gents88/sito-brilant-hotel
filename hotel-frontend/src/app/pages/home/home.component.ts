import { Component, OnInit, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../core/services/rooms.service';
import { Room } from '../../shared/models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, TranslateModule, SlicePipe],
  template: `
    <!-- HERO -->
    <section class="hero">
      <div class="hero-overlay">
        <div class="hero-content">
          <p class="hero-subtitle">{{ 'home.hero.subtitle' | translate }}</p>
          <h1 class="hero-title">{{ 'home.hero.title' | translate }}</h1>
          <p class="hero-desc">{{ 'home.hero.desc' | translate }}</p>
          <div class="hero-actions">
            <a routerLink="/prenota" class="btn-primary">{{ 'home.hero.cta' | translate }}</a>
            <a routerLink="/hotel" class="btn-outline">{{ 'home.hero.explore' | translate }}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURES -->
    <section class="features">
      <div class="container">
        @for (feat of features; track feat.icon) {
          <div class="feature-card">
            <span class="feat-icon">{{ feat.icon }}</span>
            <h3>{{ feat.title | translate }}</h3>
            <p>{{ feat.desc | translate }}</p>
          </div>
        }
      </div>
    </section>

    <!-- ROOMS PREVIEW -->
    <section class="rooms-section">
      <div class="container">
        <div class="section-header">
          <h2>{{ 'home.rooms.title' | translate }}</h2>
          <p>{{ 'home.rooms.subtitle' | translate }}</p>
        </div>
        <div class="rooms-grid">
          @for (room of featuredRooms(); track room._id) {
            <div class="room-card">
              <div class="room-img">
                @if (room.images.length) {
                  <img [src]="room.images[0]" [alt]="room.name" loading="lazy" />
                } @else {
                  <div class="img-placeholder">🛏️</div>
                }
                <span class="room-badge">{{ room.type }}</span>
              </div>
              <div class="room-info">
                <h3>{{ room.name }}</h3>
                <p class="room-desc">{{ room.description | slice:0:100 }}...</p>
                <div class="room-meta">
                  <span class="room-capacity">👥 {{ room.capacity }}</span>
                  <span class="room-price">€{{ room.pricePerNight }}<small>/notte</small></span>
                </div>
                <a [routerLink]="['/hotel', room._id]" class="btn-card">
                  {{ 'home.rooms.view' | translate }}
                </a>
              </div>
            </div>
          }
        </div>
        <div class="text-center" style="margin-top:2.5rem">
          <a routerLink="/hotel" class="btn-outline-dark">{{ 'home.rooms.all' | translate }}</a>
        </div>
      </div>
    </section>

    <!-- RESTAURANT TEASER -->
    <section class="restaurant-teaser">
      <div class="container rest-grid">
        <div class="rest-text">
          <p class="section-eyebrow">{{ 'home.restaurant.eyebrow' | translate }}</p>
          <h2>{{ 'home.restaurant.title' | translate }}</h2>
          <p>{{ 'home.restaurant.desc' | translate }}</p>
          <a routerLink="/ristorante" class="btn-primary">{{ 'home.restaurant.cta' | translate }}</a>
        </div>
        <div class="rest-image">🍽️</div>
      </div>
    </section>

    <!-- STATS -->
    <section class="stats">
      <div class="container stats-grid">
        @for (stat of stats; track stat.label) {
          <div class="stat-item">
            <div class="stat-number">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label | translate }}</div>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .hero {
      min-height: 90vh;
      background: linear-gradient(135deg, #0f141e 0%, #1a2035 50%, #0f141e 100%);
      display: flex;
      align-items: center;
      position: relative;
      overflow: hidden;
    }
    .hero::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 60% 50%, rgba(212,175,55,0.08) 0%, transparent 70%);
    }
    .hero-overlay { position: relative; z-index: 1; width: 100%; }
    .hero-content {
      max-width: 700px;
      margin: 0 auto;
      text-align: center;
      padding: 4rem 1.5rem;
    }
    .hero-subtitle {
      color: #d4af37;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .hero-title {
      font-family: 'Playfair Display', serif;
      font-size: clamp(2.5rem, 6vw, 4.5rem);
      color: #fff;
      margin: 0 0 1.5rem;
      line-height: 1.15;
    }
    .hero-desc {
      color: #b0b8c8;
      font-size: 1.1rem;
      margin-bottom: 2.5rem;
      line-height: 1.7;
    }
    .hero-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
    .btn-primary {
      padding: 0.9rem 2.2rem;
      background: #d4af37;
      color: #0f141e;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.95rem;
      transition: background 0.2s, transform 0.2s;
    }
    .btn-primary:hover { background: #c9a227; transform: translateY(-2px); }
    .btn-outline {
      padding: 0.9rem 2.2rem;
      border: 1.5px solid rgba(212,175,55,0.6);
      color: #d4af37;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.95rem;
      transition: all 0.2s;
    }
    .btn-outline:hover { background: rgba(212,175,55,0.07); }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; }
    .features {
      background: #131825;
      padding: 4rem 0;
    }
    .features .container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
    }
    .feature-card {
      text-align: center;
      padding: 2rem 1.5rem;
      border: 1px solid rgba(212,175,55,0.12);
      border-radius: 12px;
      background: rgba(212,175,55,0.03);
      transition: border-color 0.2s, transform 0.2s;
    }
    .feature-card:hover { border-color: rgba(212,175,55,0.35); transform: translateY(-4px); }
    .feat-icon { font-size: 2.2rem; display: block; margin-bottom: 1rem; }
    .feature-card h3 { color: #d4af37; margin: 0 0 0.5rem; font-size: 1.05rem; }
    .feature-card p { color: #888; font-size: 0.875rem; margin: 0; }
    .rooms-section { padding: 5rem 0; background: #0f141e; }
    .section-header { text-align: center; margin-bottom: 3rem; }
    .section-header h2 {
      font-family: 'Playfair Display', serif;
      color: #fff;
      font-size: 2.2rem;
      margin: 0 0 0.75rem;
    }
    .section-header p { color: #888; font-size: 1rem; }
    .rooms-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 2rem;
    }
    .room-card {
      background: #131825;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(212,175,55,0.1);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .room-card:hover { transform: translateY(-6px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
    .room-img { position: relative; height: 200px; background: #1a2035; overflow: hidden; }
    .room-img img { width: 100%; height: 100%; object-fit: cover; }
    .img-placeholder { display: flex; align-items: center; justify-content: center; height: 100%; font-size: 3rem; }
    .room-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(212,175,55,0.85);
      color: #0f141e;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: capitalize;
    }
    .room-info { padding: 1.25rem; }
    .room-info h3 { color: #e0e0e0; margin: 0 0 0.5rem; font-size: 1.1rem; }
    .room-desc { color: #888; font-size: 0.85rem; margin: 0 0 1rem; }
    .room-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .room-capacity { color: #aaa; font-size: 0.85rem; }
    .room-price { color: #d4af37; font-size: 1.2rem; font-weight: 700; }
    .room-price small { font-size: 0.7rem; color: #aaa; font-weight: 400; }
    .btn-card {
      display: block;
      text-align: center;
      padding: 0.6rem;
      background: rgba(212,175,55,0.1);
      border: 1px solid rgba(212,175,55,0.3);
      color: #d4af37;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.875rem;
      transition: all 0.2s;
    }
    .btn-card:hover { background: rgba(212,175,55,0.2); }
    .text-center { text-align: center; }
    .btn-outline-dark {
      padding: 0.8rem 2.5rem;
      border: 1.5px solid rgba(212,175,55,0.5);
      color: #d4af37;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
    }
    .restaurant-teaser {
      padding: 5rem 0;
      background: linear-gradient(135deg, #131825, #1a2035);
    }
    .rest-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
      align-items: center;
    }
    .rest-text .section-eyebrow {
      color: #d4af37;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      font-size: 0.8rem;
      margin-bottom: 0.75rem;
    }
    .rest-text h2 {
      font-family: 'Playfair Display', serif;
      color: #fff;
      font-size: 2rem;
      margin: 0 0 1rem;
    }
    .rest-text p { color: #888; margin-bottom: 2rem; line-height: 1.7; }
    .rest-image {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8rem;
      opacity: 0.6;
    }
    .stats { background: #0a0e16; padding: 4rem 0; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 2rem;
      text-align: center;
    }
    .stat-number {
      font-family: 'Playfair Display', serif;
      font-size: 3rem;
      color: #d4af37;
      font-weight: 700;
    }
    .stat-label { color: #888; font-size: 0.9rem; margin-top: 0.3rem; }
    @media (max-width: 768px) {
      .rest-grid, .stats-grid { grid-template-columns: 1fr 1fr; }
      .rest-image { display: none; }
    }
    @media (max-width: 480px) {
      .stats-grid { grid-template-columns: 1fr 1fr; }
    }
  `],
})
export class HomeComponent implements OnInit {
  featuredRooms = signal<Room[]>([]);

  features = [
    { icon: '🏊', title: 'home.feat.pool', desc: 'home.feat.pool_desc' },
    { icon: '🍽️', title: 'home.feat.restaurant', desc: 'home.feat.restaurant_desc' },
    { icon: '💆', title: 'home.feat.spa', desc: 'home.feat.spa_desc' },
    { icon: '🏋️', title: 'home.feat.gym', desc: 'home.feat.gym_desc' },
    { icon: '📶', title: 'home.feat.wifi', desc: 'home.feat.wifi_desc' },
    { icon: '🚗', title: 'home.feat.parking', desc: 'home.feat.parking_desc' },
  ];

  stats = [
    { value: '50+', label: 'home.stats.rooms' },
    { value: '10K+', label: 'home.stats.guests' },
    { value: '4.8★', label: 'home.stats.rating' },
    { value: '20+', label: 'home.stats.years' },
  ];

  constructor(private roomsService: RoomsService) {}

  ngOnInit() {
    this.roomsService.getAll().subscribe({
      next: (rooms) => this.featuredRooms.set(rooms.slice(0, 3)),
      error: () => {},
    });
  }
}
