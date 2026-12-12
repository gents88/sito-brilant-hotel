import { Component, OnInit, signal, computed } from '@angular/core';
import { SlicePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../core/services/rooms.service';
import { Room } from '../../shared/models/models';

@Component({
  selector: 'app-hotel',
  standalone: true,
  imports: [RouterLink, TranslateModule, SlicePipe, TitleCasePipe],
  template: `
    <div class="page-header">
      <h1>{{ 'hotel.title' | translate }}</h1>
      <p>{{ 'hotel.subtitle' | translate }}</p>
    </div>

    <section class="section">
      <div class="section-container">
        <!-- Filter Tabs -->
        <div class="filter-tabs">
          @for (f of filters; track f.value) {
            <button class="filter-tab" [class.active]="activeFilter() === f.value"
                    (click)="setFilter(f.value)">
              {{ f.labelKey | translate }}
            </button>
          }
        </div>

        @if (loading()) {
          <div class="text-center" style="padding:3rem">
            <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
          </div>
        } @else if (!filtered().length) {
          <div class="text-center" style="padding:3rem">
            <p style="color:var(--text-secondary)">{{ 'common.noResults' | translate }}</p>
          </div>
        } @else {
          <div class="grid-3">
            @for (room of filtered(); track room._id) {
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
                    <span><i class="fas fa-star"></i> {{ room.rating }}/5</span>
                  </div>
                  <p class="room-card-desc">{{ room.description | slice:0:120 }}...</p>
                  <div class="room-services">
                    @for (s of (room.amenities || []).slice(0,4); track s) {
                      <span class="room-service-tag"><i class="fas fa-check"></i> {{ s }}</span>
                    }
                  </div>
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
      </div>
    </section>
  `,
})
export class HotelComponent implements OnInit {
  allRooms      = signal<Room[]>([]);
  activeFilter  = signal('all');
  loading       = signal(true);

  filters = [
    { value: 'all',          labelKey: 'hotel.filterAll'         },
    { value: 'standard',     labelKey: 'hotel.filterStandard'    },
    { value: 'superior',     labelKey: 'hotel.filterSuperior'    },
    { value: 'deluxe',       labelKey: 'hotel.filterDeluxe'      },
    { value: 'suite',        labelKey: 'hotel.filterSuite'       },
    { value: 'presidential', labelKey: 'hotel.filterPresidential'},
  ];

  filtered = computed(() => {
    const f = this.activeFilter();
    const rooms = this.allRooms();
    return f === 'all' ? rooms : rooms.filter(r => r.type === f);
  });

  constructor(private roomsService: RoomsService) {}

  ngOnInit() {
    this.roomsService.getAll().subscribe({
      next: (data: any) => {
        const list: Room[] = Array.isArray(data) ? data : (data?.data ?? []);
        this.allRooms.set(list.filter((r: Room) => r.isAvailable));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  setFilter(val: string) { this.activeFilter.set(val); }
}
