import { Component, OnInit, signal, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MenuService } from '../../core/services/menu.service';
import { RestaurantService } from '../../core/services/restaurant.service';
import { MenuItem } from '../../shared/models/models';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-restaurant',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, DecimalPipe],
  template: `
    <div class="page-header">
      <h1>{{ 'restaurant.title' | translate }}</h1>
      <p>{{ 'restaurant.subtitle' | translate }}</p>
    </div>

    <!-- ============ MENU ============ -->
    <section class="section">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'restaurant.menuTitle' | translate }}</h2>
          <div class="section-divider"></div>
        </div>

        <div class="category-tabs">
          @for (cat of categories; track cat.value) {
            <button class="category-tab" [class.active]="activeCategory() === cat.value"
                    (click)="activeCategory.set(cat.value)">
              {{ cat.labelKey | translate }}
            </button>
          }
        </div>

        @if (loadingMenu()) {
          <div class="text-center" style="padding:3rem">
            <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
          </div>
        } @else if (!filteredMenu().length) {
          <div class="text-center" style="padding:3rem">
            <p style="color:var(--text-secondary)">{{ 'common.noResults' | translate }}</p>
          </div>
        } @else {
          <div class="grid-2">
            @for (item of filteredMenu(); track item._id) {
              <div class="menu-card">
                <div class="menu-card-img">
                  <img [src]="item.image || '/assets/img/placeholder.svg'"
                       [alt]="item.name" width="400" height="300" loading="lazy" decoding="async">
                </div>
                <div class="menu-card-body">
                  @if (item.isAvailable) {
                    <span class="menu-card-featured">&#9733; {{ 'restaurant.featured' | translate }}</span>
                  }
                  <div class="menu-card-name">{{ item.name }}</div>
                  <div class="menu-card-desc">{{ item.description }}</div>
                  <div class="menu-card-price">&euro;{{ item.price | number:'1.2-2' }}</div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </section>

    <!-- ============ GALLERY ============ -->
    <section class="section section-alt">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'restaurant.gallery' | translate }}</h2>
          <div class="section-divider"></div>
        </div>
        <div class="gallery-grid">
          <div class="gallery-item"><img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600" alt="Restaurant" width="600" height="400" loading="lazy" decoding="async"></div>
          <div class="gallery-item"><img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600" alt="Interior" width="600" height="400" loading="lazy" decoding="async"></div>
          <div class="gallery-item"><img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600" alt="Food" width="600" height="400" loading="lazy" decoding="async"></div>
          <div class="gallery-item"><img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600" alt="Bar" width="600" height="400" loading="lazy" decoding="async"></div>
          <div class="gallery-item"><img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600" alt="Dish" width="600" height="400" loading="lazy" decoding="async"></div>
          <div class="gallery-item"><img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?w=600" alt="Wine" width="600" height="400" loading="lazy" decoding="async"></div>
        </div>
      </div>
    </section>

    <!-- ============ RESERVATION FORM ============ -->
    <section class="section">
      <div class="section-container">
        <div class="section-header">
          <h2>{{ 'restaurant.reserveTitle' | translate }}</h2>
          <div class="section-divider"></div>
          <p>{{ 'restaurant.reserveSubtitle' | translate }}</p>
        </div>

        <!-- Hours info -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem;margin-bottom:2rem;max-width:700px;margin-left:auto;margin-right:auto">
          <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.2rem;text-align:center">
            <i class="fas fa-sun" style="color:var(--accent);font-size:1.3rem;margin-bottom:0.5rem;display:block"></i>
            <p style="font-size:0.85rem;color:var(--text-secondary)">{{ 'restaurant.hoursLunch' | translate }}</p>
          </div>
          <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.2rem;text-align:center">
            <i class="fas fa-moon" style="color:var(--accent);font-size:1.3rem;margin-bottom:0.5rem;display:block"></i>
            <p style="font-size:0.85rem;color:var(--text-secondary)">{{ 'restaurant.hoursDinner' | translate }}</p>
          </div>
          <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:1.2rem;text-align:center">
            <i class="fas fa-info-circle" style="color:var(--accent);font-size:1.3rem;margin-bottom:0.5rem;display:block"></i>
            <p style="font-size:0.85rem;color:var(--text-secondary)">{{ 'restaurant.hoursClosed' | translate }}</p>
          </div>
        </div>

        @if (reservationSuccess()) {
          <div class="success-state">
            <div class="success-icon"><i class="fas fa-check"></i></div>
            <h2>{{ 'restaurant.success' | translate }}</h2>
            <p>{{ 'restaurant.successText' | translate }}</p>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="onSubmit()"
                style="max-width:700px;margin:0 auto;background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow)">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ 'restaurant.name' | translate }}</label>
                <input class="form-control" formControlName="name"
                       [class.error]="form.get('name')!.invalid && form.get('name')!.touched">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'restaurant.email' | translate }}</label>
                <input type="email" class="form-control" formControlName="email"
                       [class.error]="form.get('email')!.invalid && form.get('email')!.touched">
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ 'restaurant.phone' | translate }}</label>
                <input class="form-control" formControlName="phone">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'restaurant.guests' | translate }}</label>
                <select class="form-control" formControlName="guests">
                  @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
                    <option [value]="n">{{ n }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">{{ 'restaurant.date' | translate }}</label>
                <input type="date" class="form-control" formControlName="date"
                       [min]="today"
                       [class.error]="form.get('date')!.invalid && form.get('date')!.touched">
              </div>
              <div class="form-group">
                <label class="form-label">{{ 'restaurant.time' | translate }}</label>
                <select class="form-control" formControlName="time">
                  <option value="12:00">12:00</option>
                  <option value="12:30">12:30</option>
                  <option value="13:00">13:00</option>
                  <option value="13:30">13:30</option>
                  <option value="19:00">19:00</option>
                  <option value="19:30">19:30</option>
                  <option value="20:00">20:00</option>
                  <option value="20:30">20:30</option>
                  <option value="21:00">21:00</option>
                  <option value="21:30">21:30</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">{{ 'restaurant.message' | translate }}</label>
              <textarea class="form-control" formControlName="message" rows="3"
                        [placeholder]="'restaurant.messagePlaceholder' | translate"></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="submitting()">
              @if (submitting()) {
                <span class="loading-spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;margin-right:0.5rem"></span>
              }
              {{ 'restaurant.submit' | translate }}
            </button>
          </form>
        }
      </div>
    </section>
  `,
})
export class RestaurantComponent implements OnInit {
  allMenu          = signal<MenuItem[]>([]);
  activeCategory   = signal('all');
  loadingMenu      = signal(true);
  reservationSuccess = signal(false);
  submitting       = signal(false);

  today = new Date().toISOString().split('T')[0];

  categories = [
    { value: 'all',       labelKey: 'restaurant.categories.all'      },
    { value: 'antipasto', labelKey: 'restaurant.categories.antipasti' },
    { value: 'primo',     labelKey: 'restaurant.categories.primi'     },
    { value: 'secondo',   labelKey: 'restaurant.categories.secondi'   },
    { value: 'dolce',     labelKey: 'restaurant.categories.dolci'     },
    { value: 'bevande',   labelKey: 'restaurant.categories.bevande'   },
  ];

  filteredMenu = computed(() => {
    const cat  = this.activeCategory();
    const menu = this.allMenu();
    return cat === 'all' ? menu : menu.filter(m => m.category === cat);
  });

  form = this.fb.group({
    name:    ['', Validators.required],
    email:   ['', [Validators.required, Validators.email]],
    phone:   [''],
    guests:  [2],
    date:    ['', Validators.required],
    time:    ['20:00'],
    message: [''],
  });

  constructor(
    private menuService: MenuService,
    private restaurantService: RestaurantService,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.menuService.getAll().subscribe({
      next: (data: any) => {
        const list: MenuItem[] = Array.isArray(data) ? data : (data?.data ?? []);
        this.allMenu.set(list);
        this.loadingMenu.set(false);
      },
      error: () => this.loadingMenu.set(false),
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);

    const v = this.form.value;
    this.restaurantService.create({
      guestName: v.name as string,
      guestEmail: v.email as string,
      guestPhone: v.phone as string,
      date: v.date as string,
      time: v.time as string,
      numberOfGuests: v.guests as number,
      specialRequests: v.message as string,
    }).subscribe({
      next: () => {
        this.reservationSuccess.set(true);
        this.submitting.set(false);
      },
      error: () => {
        this.submitting.set(false);
        alert('Error submitting reservation');
      },
    });
  }
}
