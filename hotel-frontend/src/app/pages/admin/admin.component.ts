import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslateModule],
  template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-sidebar-header">
          <h1><i class="fas fa-gem"></i> Hotel Brilant</h1>
          <p>{{ 'admin.welcome' | translate }}</p>
        </div>
        <a routerLink="dashboard" routerLinkActive="active" class="admin-nav-item">
          <i class="fas fa-chart-pie"></i> {{ 'admin.tabs.dashboard' | translate }}
        </a>
        <a routerLink="bookings" routerLinkActive="active" class="admin-nav-item">
          <i class="fas fa-calendar-alt"></i> {{ 'admin.tabs.bookings' | translate }}
        </a>
        <a routerLink="reservations" routerLinkActive="active" class="admin-nav-item">
          <i class="fas fa-utensils"></i> {{ 'admin.tabs.restaurant' | translate }}
        </a>
        <a routerLink="rooms" routerLinkActive="active" class="admin-nav-item">
          <i class="fas fa-door-open"></i> {{ 'admin.tabs.rooms' | translate }}
        </a>
        <a routerLink="menu" routerLinkActive="active" class="admin-nav-item">
          <i class="fas fa-book-open"></i> {{ 'admin.tabs.menu' | translate }}
        </a>
        <a routerLink="payments" routerLinkActive="active" class="admin-nav-item">
          <i class="fas fa-credit-card"></i> {{ 'admin.tabs.payments' | translate }}
        </a>
        <a routerLink="/" class="admin-nav-item" style="margin-top:auto;">
          <i class="fas fa-arrow-left"></i> {{ 'nav.home' | translate }}
        </a>
      </aside>
      <main class="admin-main">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AdminComponent {}
