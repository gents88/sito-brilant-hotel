import { Component, OnInit, signal } from '@angular/core';
import { SlicePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../core/services/rooms.service';
import { Room } from '../../shared/models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, TranslateModule, SlicePipe, TitleCasePipe],
  template: `
    <!-- ============ HERO ============ -->
    <section class="hero">
      <div class="hero-bg" style="background-image: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=80')"></div>
      <div class="hero-content">
        <div class="hero-subtitle-top">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
        <h1>{{ 'home.heroTitle' | translate }}</h1>
        <p>{{ 'home.heroSubtitle' | translate }}</p>
        <div class="hero-buttons">
          <a routerLink="/prenota" class="btn btn-accent btn-lg">
            <i class="fas fa-calendar-check"></i>
            {{ 'home.heroCta' | translate }}
          </a>
          <a routerLink="/ristorante" class="btn btn-outline-white btn-lg">
            <i class="fas fa-utensils"></i>
            {{ 'home.heroCtaMenu' | translate }}
          </a>
        </div>
      </div>
    </section>

    <!-- ============ WELCOME ============ -->
    <section class="section">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'home.welcomeTitle' | translate }}</h2>
          <div class="section-divider"></div>
          <p>{{ 'home.welcomeText' | translate }}</p>
        </div>
      </div>
    </section>

    <!-- ============ FEATURES ============ -->
    <section class="section section-alt">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'home.featuresTitle' | translate }}</h2>
          <div class="section-divider"></div>
        </div>
        <div class="grid-4">
          <div class="feature-card">
            <div class="feature-icon"><i class="fas fa-bed"></i></div>
            <h3>{{ 'home.feature1Title' | translate }}</h3>
            <p>{{ 'home.feature1Text' | translate }}</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon"><i class="fas fa-utensils"></i></div>
            <h3>{{ 'home.feature2Title' | translate }}</h3>
            <p>{{ 'home.feature2Text' | translate }}</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon"><i class="fas fa-map-marker-alt"></i></div>
            <h3>{{ 'home.feature3Title' | translate }}</h3>
            <p>{{ 'home.feature3Text' | translate }}</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon"><i class="fas fa-wifi"></i></div>
            <h3>{{ 'home.feature4Title' | translate }}</h3>
            <p>{{ 'home.feature4Text' | translate }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ ROOMS PREVIEW ============ -->
    <section class="section">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'home.roomsTitle' | translate }}</h2>
          <div class="section-divider"></div>
          <p>{{ 'home.roomsSubtitle' | translate }}</p>
        </div>

        @if (loading()) {
          <div class="text-center" style="padding:3rem">
            <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
          </div>
        } @else {
          <div class="grid-3">
            @for (room of rooms(); track room._id) {
              <div class="room-card" style="cursor:pointer" [routerLink]="['/hotel', room._id]">
                <div class="room-card-img">
                  <img [src]="room.images[0] || '/assets/img/placeholder.svg'"
                       [alt]="room.name" width="800" height="600" loading="lazy" decoding="async">
                  <div class="room-card-badge">{{ room.type | titlecase }}</div>
                </div>
                <div class="room-card-body">
                  <h3 class="room-card-title">{{ room.name }}</h3>
                  <div class="room-card-meta">
                    <span><i class="fas fa-user-friends"></i> {{ room.capacity }} {{ 'hotel.guests' | translate }}</span>
                    <span><i class="fas fa-user-friends"></i> {{ room.capacity }} {{ 'hotel.guests' | translate }}</span>
                  </div>
                  <p class="room-card-desc">{{ room.description | slice:0:120 }}...</p>
                  <div class="room-card-footer">
                    <div class="room-card-price">
                      &euro;{{ room.pricePerNight }}
                      <span>/ {{ 'hotel.perNight' | translate }}</span>
                    </div>
                    <a [routerLink]="['/hotel', room._id]" class="btn btn-sm btn-primary">
                      {{ 'hotel.viewDetails' | translate }}
                    </a>
                  </div>
                </div>
              </div>
            }
          </div>
        }

        <div class="text-center mt-2">
          <a routerLink="/hotel" class="btn btn-primary btn-lg">
            <i class="fas fa-door-open"></i>
            {{ 'home.roomsCta' | translate }}
          </a>
        </div>
      </div>
    </section>

    <!-- ============ RESTAURANT PREVIEW ============ -->
    <section class="section section-dark">
      <div class="section-container">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:3rem;align-items:center">
          <div>
            <h2 style="color:white;font-size:2.2rem;margin-bottom:1rem">
              {{ 'home.restaurantTitle' | translate }}
            </h2>
            <div class="section-divider" style="margin:1rem 0"></div>
            <p style="font-size:1.05rem;opacity:0.85;margin-bottom:2rem;line-height:1.8">
              {{ 'home.restaurantText' | translate }}
            </p>
            <a routerLink="/ristorante" class="btn btn-accent btn-lg">
              <i class="fas fa-book-open"></i>
              {{ 'home.restaurantCta' | translate }}
            </a>
          </div>
          <div class="gallery-grid" style="grid-template-columns:1fr 1fr">
            <div class="gallery-item" style="height:180px">
              <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400" alt="Restaurant" width="400" height="180" loading="lazy" decoding="async">
            </div>
            <div class="gallery-item" style="height:180px">
              <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400" alt="Food" width="400" height="180" loading="lazy" decoding="async">
            </div>
            <div class="gallery-item" style="height:180px">
              <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400" alt="Interior" width="400" height="180" loading="lazy" decoding="async">
            </div>
            <div class="gallery-item" style="height:180px">
              <img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400" alt="Wine" width="400" height="180" loading="lazy" decoding="async">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ TESTIMONIALS ============ -->
    <section class="section section-alt">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'home.testimonialsTitle' | translate }}</h2>
          <div class="section-divider"></div>
        </div>
        <div class="grid-3">
          <div class="testimonial-card">
            <div class="testimonial-stars">
              <i class="fas fa-star"></i><i class="fas fa-star"></i>
              <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
            </div>
            <p class="testimonial-text">{{ 'home.testimonial1' | translate }}</p>
            <p class="testimonial-author">— {{ 'home.testimonial1Author' | translate }}</p>
          </div>
          <div class="testimonial-card">
            <div class="testimonial-stars">
              <i class="fas fa-star"></i><i class="fas fa-star"></i>
              <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
            </div>
            <p class="testimonial-text">{{ 'home.testimonial2' | translate }}</p>
            <p class="testimonial-author">— {{ 'home.testimonial2Author' | translate }}</p>
          </div>
          <div class="testimonial-card">
            <div class="testimonial-stars">
              <i class="fas fa-star"></i><i class="fas fa-star"></i>
              <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
            </div>
            <p class="testimonial-text">{{ 'home.testimonial3' | translate }}</p>
            <p class="testimonial-author">— {{ 'home.testimonial3Author' | translate }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ CTA ============ -->
    <section class="cta-section">
      <h2>{{ 'home.ctaTitle' | translate }}</h2>
      <p>{{ 'home.ctaText' | translate }}</p>
      <a routerLink="/prenota" class="btn btn-accent btn-lg">
        <i class="fas fa-calendar-check"></i>
        {{ 'home.ctaButton' | translate }}
      </a>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  rooms   = signal<Room[]>([]);
  loading = signal(true);

  constructor(private roomsService: RoomsService) {}

  ngOnInit() {
    this.roomsService.getAll().subscribe({
      next: (data: any) => {
        const list: Room[] = Array.isArray(data) ? data : (data?.data ?? []);
        this.rooms.set(list.filter((r: Room) => r.isAvailable).slice(0, 3));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
