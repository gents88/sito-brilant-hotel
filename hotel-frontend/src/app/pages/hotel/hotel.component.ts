import { Component, OnInit, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../core/services/rooms.service';
import { Room } from '../../shared/models/models';

@Component({
  selector: 'app-hotel',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslateModule, SlicePipe],
  template: `
    <div class="page-header">
      <h1>{{ 'hotel.title' | translate }}</h1>
      <p>{{ 'hotel.subtitle' | translate }}</p>
    </div>

    <div class="container">
      <!-- Filters -->
      <div class="filters">
        <select [(ngModel)]="filterType" (ngModelChange)="applyFilters()">
          <option value="">{{ 'hotel.filter.all' | translate }}</option>
          <option value="single">Single</option>
          <option value="double">Double</option>
          <option value="deluxe">Deluxe</option>
          <option value="suite">Suite</option>
          <option value="family">Family</option>
        </select>
        <select [(ngModel)]="sortBy" (ngModelChange)="applyFilters()">
          <option value="price-asc">{{ 'hotel.sort.price_asc' | translate }}</option>
          <option value="price-desc">{{ 'hotel.sort.price_desc' | translate }}</option>
          <option value="capacity">{{ 'hotel.sort.capacity' | translate }}</option>
        </select>
        <span class="results-count">{{ filtered().length }} {{ 'hotel.filter.results' | translate }}</span>
      </div>

      @if (loading()) {
        <div class="loading-grid">
          @for (n of [1,2,3,4,5,6]; track n) {
            <div class="skeleton-card"></div>
          }
        </div>
      } @else {
        <div class="rooms-grid">
          @for (room of filtered(); track room._id) {
            <div class="room-card">
              <div class="room-img">
                @if (room.images.length) {
                  <img [src]="room.images[0]" [alt]="room.name" loading="lazy" />
                } @else {
                  <div class="img-placeholder">🛏️</div>
                }
                <span class="badge-type">{{ room.type }}</span>
                @if (!room.isAvailable) {
                  <div class="unavailable-overlay">{{ 'hotel.unavailable' | translate }}</div>
                }
              </div>
              <div class="card-body">
                <h3>{{ room.name }}</h3>
                <p class="desc">{{ room.description | slice:0:120 }}...</p>
                <div class="amenities">
                  @for (a of room.amenities.slice(0,4); track a) {
                    <span class="amenity-tag">{{ a }}</span>
                  }
                </div>
                <div class="card-footer">
                  <div>
                    <div class="capacity">👥 max {{ room.capacity }}</div>
                    <div class="price">€{{ room.pricePerNight }}<small>/notte</small></div>
                  </div>
                  <a [routerLink]="['/hotel', room._id]" class="btn-details">
                    {{ 'hotel.view' | translate }}
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
        @if (!filtered().length) {
          <div class="empty-state">
            <p>🔍 {{ 'hotel.no_results' | translate }}</p>
          </div>
        }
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
    .page-header h1 {
      font-family: 'Playfair Display', serif;
      color: #fff;
      font-size: 2.8rem;
      margin: 0 0 0.75rem;
    }
    .page-header p { color: #888; font-size: 1rem; }
    .container { max-width: 1280px; margin: 0 auto; padding: 2.5rem 1.5rem 4rem; }
    .filters {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 2.5rem;
      flex-wrap: wrap;
    }
    .filters select {
      padding: 0.6rem 1rem;
      background: #131825;
      border: 1px solid rgba(212,175,55,0.2);
      color: #e0e0e0;
      border-radius: 6px;
      font-size: 0.875rem;
      cursor: pointer;
    }
    .results-count { color: #666; font-size: 0.875rem; margin-left: auto; }
    .rooms-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 2rem;
    }
    .loading-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 2rem;
    }
    .skeleton-card {
      height: 420px;
      background: linear-gradient(90deg, #131825 25%, #1a2035 50%, #131825 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 12px;
    }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
    .room-card {
      background: #131825;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(212,175,55,0.1);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .room-card:hover { transform: translateY(-6px); box-shadow: 0 16px 50px rgba(0,0,0,0.4); }
    .room-img { position: relative; height: 220px; background: #0f141e; overflow: hidden; }
    .room-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
    .room-card:hover .room-img img { transform: scale(1.05); }
    .img-placeholder { display: flex; align-items: center; justify-content: center; height: 100%; font-size: 3.5rem; }
    .badge-type {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(212,175,55,0.9);
      color: #0f141e;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: capitalize;
    }
    .unavailable-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,0.65);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #e74c3c;
      font-weight: 700;
      font-size: 1rem;
      letter-spacing: 0.05em;
    }
    .card-body { padding: 1.5rem; }
    .card-body h3 { color: #e0e0e0; margin: 0 0 0.5rem; font-size: 1.15rem; }
    .desc { color: #888; font-size: 0.85rem; margin: 0 0 1rem; line-height: 1.6; }
    .amenities { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 1.25rem; }
    .amenity-tag {
      padding: 3px 8px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 4px;
      color: #aaa;
      font-size: 0.72rem;
    }
    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .capacity { color: #888; font-size: 0.8rem; }
    .price { color: #d4af37; font-size: 1.3rem; font-weight: 700; }
    .price small { font-size: 0.7rem; color: #aaa; font-weight: 400; }
    .btn-details {
      padding: 0.6rem 1.4rem;
      background: #d4af37;
      color: #0f141e;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.875rem;
      white-space: nowrap;
      transition: background 0.2s;
    }
    .btn-details:hover { background: #c9a227; }
    .empty-state { text-align: center; padding: 4rem; color: #666; font-size: 1rem; }
    @media (max-width: 640px) {
      .rooms-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class HotelComponent implements OnInit {
  loading = signal(true);
  rooms = signal<Room[]>([]);
  filtered = signal<Room[]>([]);
  filterType = '';
  sortBy = 'price-asc';

  constructor(private roomsService: RoomsService) {}

  ngOnInit() {
    this.roomsService.getAll().subscribe({
      next: (rooms) => {
        this.rooms.set(rooms);
        this.applyFilters();
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  applyFilters() {
    let result = this.rooms();
    if (this.filterType) result = result.filter((r) => r.type === this.filterType);
    if (this.sortBy === 'price-asc') result = [...result].sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (this.sortBy === 'price-desc') result = [...result].sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (this.sortBy === 'capacity') result = [...result].sort((a, b) => b.capacity - a.capacity);
    this.filtered.set(result);
  }
}
