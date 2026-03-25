import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MenuService } from '../../core/services/menu.service';
import { RestaurantService } from '../../core/services/restaurant.service';
import { MenuItem } from '../../shared/models/models';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-restaurant',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, NgClass],
  template: `
    <!-- Hero -->
    <div class="rest-hero">
      <div class="rest-hero-content">
        <p class="eyebrow">{{ 'restaurant.eyebrow' | translate }}</p>
        <h1>{{ 'restaurant.title' | translate }}</h1>
        <p>{{ 'restaurant.subtitle' | translate }}</p>
        <p class="hours">🕐 07:00 – 23:00 &nbsp;·&nbsp; 📅 {{ 'restaurant.open_daily' | translate }}</p>
      </div>
    </div>

    <div class="container">
      <!-- Menu Section -->
      <section class="menu-section">
        <div class="section-header">
          <h2>{{ 'restaurant.menu_title' | translate }}</h2>
        </div>

        <!-- Category Tabs -->
        <div class="category-tabs">
          <button
            class="tab-btn"
            [ngClass]="{ active: activeCategory() === '' }"
            (click)="setCategory('')"
          >{{ 'restaurant.cat.all' | translate }}</button>
          @for (cat of categories; track cat.value) {
            <button
              class="tab-btn"
              [ngClass]="{ active: activeCategory() === cat.value }"
              (click)="setCategory(cat.value)"
            >{{ cat.icon }} {{ cat.label | translate }}</button>
          }
        </div>

        @if (menuLoading()) {
          <div class="loading-center"><div class="spinner"></div></div>
        } @else {
          <div class="menu-grid">
            @for (item of filteredMenu(); track item._id) {
              <div class="menu-item">
                <div class="menu-img">
                  @if (item.image) {
                    <img [src]="item.image" [alt]="item.name" loading="lazy" />
                  } @else {
                    <div class="menu-emoji">🍽️</div>
                  }
                  <div class="menu-badges">
                    @if (item.isVegan) { <span class="badge vegan">🌱 Vegan</span> }
                    @else if (item.isVegetarian) { <span class="badge veg">🥦 Veg</span> }
                  </div>
                </div>
                <div class="menu-info">
                  <h4>{{ item.name }}</h4>
                  <p>{{ item.description }}</p>
                  @if (item.allergens.length) {
                    <p class="allergens">⚠️ {{ item.allergens.join(', ') }}</p>
                  }
                  <div class="menu-price">€{{ item.price.toFixed(2) }}</div>
                </div>
              </div>
            }
          </div>
          @if (!filteredMenu().length) {
            <div class="empty">{{ 'restaurant.no_items' | translate }}</div>
          }
        }
      </section>

      <!-- Reservation Form -->
      <section class="reservation-section">
        <div class="section-header">
          <h2>{{ 'restaurant.reserve_title' | translate }}</h2>
          <p>{{ 'restaurant.reserve_subtitle' | translate }}</p>
        </div>

        @if (success()) {
          <div class="success-msg">
            ✅ {{ 'restaurant.success' | translate }}
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" class="res-form">
            <div class="form-grid">
              <div class="form-group">
                <label>{{ 'form.name' | translate }} *</label>
                <input formControlName="guestName" type="text" [placeholder]="'form.name_ph' | translate" />
                @if (form.get('guestName')?.invalid && form.get('guestName')?.touched) {
                  <span class="error">{{ 'form.required' | translate }}</span>
                }
              </div>
              <div class="form-group">
                <label>{{ 'form.email' | translate }} *</label>
                <input formControlName="guestEmail" type="email" [placeholder]="'form.email_ph' | translate" />
                @if (form.get('guestEmail')?.invalid && form.get('guestEmail')?.touched) {
                  <span class="error">{{ 'form.email_invalid' | translate }}</span>
                }
              </div>
              <div class="form-group">
                <label>{{ 'form.phone' | translate }}</label>
                <input formControlName="guestPhone" type="tel" [placeholder]="'form.phone_ph' | translate" />
              </div>
              <div class="form-group">
                <label>{{ 'form.guests' | translate }} *</label>
                <input formControlName="numberOfGuests" type="number" min="1" max="20" />
              </div>
              <div class="form-group">
                <label>{{ 'form.date' | translate }} *</label>
                <input formControlName="date" type="date" [min]="minDate" />
              </div>
              <div class="form-group">
                <label>{{ 'form.time' | translate }} *</label>
                <select formControlName="time">
                  @for (t of timeSlots; track t) {
                    <option [value]="t">{{ t }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="form-group full">
              <label>{{ 'form.special_requests' | translate }}</label>
              <textarea formControlName="specialRequests" rows="3" [placeholder]="'form.special_ph' | translate"></textarea>
            </div>
            <button type="submit" class="btn-submit" [disabled]="form.invalid || submitting()">
              @if (submitting()) { ⏳ } @else { ✉️ }
              {{ 'restaurant.reserve_btn' | translate }}
            </button>
            @if (error()) {
              <div class="error-msg">⚠️ {{ error() }}</div>
            }
          </form>
        }
      </section>
    </div>
  `,
  styles: [`
    .rest-hero {
      background: linear-gradient(135deg, #0f141e, #1a2035);
      text-align: center;
      padding: 5rem 1.5rem 3rem;
      border-bottom: 1px solid rgba(212,175,55,0.15);
    }
    .eyebrow {
      color: #d4af37;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      font-size: 0.8rem;
      margin-bottom: 0.75rem;
    }
    .rest-hero h1 {
      font-family: 'Playfair Display', serif;
      color: #fff;
      font-size: 2.8rem;
      margin: 0 0 0.75rem;
    }
    .rest-hero p { color: #888; font-size: 1rem; }
    .hours { color: #d4af37 !important; font-size: 0.9rem !important; margin-top: 0.5rem !important; }
    .container { max-width: 1280px; margin: 0 auto; padding: 3rem 1.5rem 5rem; }
    .section-header { text-align: center; margin-bottom: 2.5rem; }
    .section-header h2 { font-family: 'Playfair Display', serif; color: #fff; font-size: 2rem; margin: 0 0 0.5rem; }
    .section-header p { color: #888; }
    .menu-section { margin-bottom: 5rem; }
    .category-tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; margin-bottom: 2.5rem; }
    .tab-btn {
      padding: 0.5rem 1.2rem;
      background: transparent;
      border: 1px solid rgba(212,175,55,0.25);
      color: #aaa;
      border-radius: 20px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.2s;
    }
    .tab-btn.active, .tab-btn:hover {
      background: rgba(212,175,55,0.12);
      border-color: rgba(212,175,55,0.6);
      color: #d4af37;
    }
    .loading-center { display: flex; justify-content: center; padding: 3rem; }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(212,175,55,0.1); border-top-color: #d4af37; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
    .menu-item { background: #131825; border-radius: 10px; overflow: hidden; border: 1px solid rgba(255,255,255,0.05); display: flex; flex-direction: column; }
    .menu-img { position: relative; height: 160px; background: #0a0e16; overflow: hidden; }
    .menu-img img { width: 100%; height: 100%; object-fit: cover; }
    .menu-emoji { display: flex; align-items: center; justify-content: center; height: 100%; font-size: 3rem; }
    .menu-badges { position: absolute; top: 8px; right: 8px; display: flex; flex-direction: column; gap: 4px; }
    .badge { padding: 2px 8px; border-radius: 10px; font-size: 0.7rem; font-weight: 600; }
    .badge.vegan { background: #2ecc71; color: #fff; }
    .badge.veg { background: #27ae60; color: #fff; }
    .menu-info { padding: 1rem; flex: 1; display: flex; flex-direction: column; }
    .menu-info h4 { color: #e0e0e0; margin: 0 0 0.4rem; font-size: 0.95rem; }
    .menu-info p { color: #888; font-size: 0.8rem; margin: 0 0 0.5rem; flex: 1; }
    .allergens { color: #f39c12 !important; font-size: 0.72rem !important; }
    .menu-price { color: #d4af37; font-size: 1.1rem; font-weight: 700; margin-top: auto; }
    .empty { text-align: center; padding: 3rem; color: #666; }
    .reservation-section { max-width: 700px; margin: 0 auto; }
    .res-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group.full { grid-column: 1 / -1; }
    .form-group label { color: #aaa; font-size: 0.85rem; }
    .form-group input, .form-group select, .form-group textarea {
      background: #131825;
      border: 1px solid rgba(212,175,55,0.2);
      border-radius: 8px;
      padding: 0.7rem 1rem;
      color: #e0e0e0;
      font-size: 0.9rem;
      transition: border-color 0.2s;
    }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
      outline: none;
      border-color: rgba(212,175,55,0.6);
    }
    .form-group textarea { resize: vertical; }
    .error { color: #e74c3c; font-size: 0.75rem; }
    .btn-submit {
      padding: 1rem;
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
    .success-msg { background: rgba(46,204,113,0.1); border: 1px solid rgba(46,204,113,0.3); color: #2ecc71; padding: 1.5rem; border-radius: 8px; text-align: center; font-size: 1rem; }
    .error-msg { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.3); color: #e74c3c; padding: 1rem; border-radius: 8px; text-align: center; }
    @media (max-width: 640px) {
      .form-grid { grid-template-columns: 1fr; }
      .menu-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class RestaurantComponent implements OnInit {
  menuLoading = signal(true);
  menuItems = signal<MenuItem[]>([]);
  filteredMenu = signal<MenuItem[]>([]);
  activeCategory = signal('');
  submitting = signal(false);
  success = signal(false);
  error = signal('');

  categories = [
    { value: 'antipasto', label: 'restaurant.cat.antipasto', icon: '🥙' },
    { value: 'primo', label: 'restaurant.cat.primo', icon: '🍝' },
    { value: 'secondo', label: 'restaurant.cat.secondo', icon: '🥩' },
    { value: 'dolce', label: 'restaurant.cat.dolce', icon: '🍮' },
    { value: 'bevande', label: 'restaurant.cat.bevande', icon: '🥤' },
    { value: 'vino', label: 'restaurant.cat.vino', icon: '🍷' },
  ];

  timeSlots = [
    '07:00','07:30','08:00','08:30','09:00','12:00','12:30','13:00',
    '13:30','14:00','19:00','19:30','20:00','20:30','21:00','21:30','22:00',
  ];

  minDate = new Date().toISOString().split('T')[0];

  form = inject(FormBuilder).group({
    guestName: ['', Validators.required],
    guestEmail: ['', [Validators.required, Validators.email]],
    guestPhone: [''],
    numberOfGuests: [2, [Validators.required, Validators.min(1), Validators.max(20)]],
    date: ['', Validators.required],
    time: ['19:00', Validators.required],
    specialRequests: [''],
  });

  constructor(
    private menuService: MenuService,
    private restaurantService: RestaurantService,
  ) {}

  ngOnInit() {
    this.menuService.getAll().subscribe({
      next: (items) => {
        this.menuItems.set(items);
        this.filteredMenu.set(items);
        this.menuLoading.set(false);
      },
      error: () => this.menuLoading.set(false),
    });
  }

  setCategory(cat: string) {
    this.activeCategory.set(cat);
    const all = this.menuItems();
    this.filteredMenu.set(cat ? all.filter((i) => i.category === cat) : all);
  }

  submit() {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.error.set('');
    const val = this.form.value as any;
    this.restaurantService.create(val).subscribe({
      next: () => {
        this.success.set(true);
        this.submitting.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Errore durante la prenotazione');
        this.submitting.set(false);
      },
    });
  }
}
