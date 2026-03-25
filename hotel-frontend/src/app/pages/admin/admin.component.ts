import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslateModule],
  template: `
    <div class="admin-layout">
      <nav class="admin-sidebar">
        <div class="sidebar-brand">⚙️ Admin</div>
        <ul class="sidebar-nav">
          <li>
            <a routerLink="dashboard" routerLinkActive="active">
              📊 {{ 'admin.nav.dashboard' | translate }}
            </a>
          </li>
          <li>
            <a routerLink="rooms" routerLinkActive="active">
              🛏️ {{ 'admin.nav.rooms' | translate }}
            </a>
          </li>
          <li>
            <a routerLink="bookings" routerLinkActive="active">
              📋 {{ 'admin.nav.bookings' | translate }}
            </a>
          </li>
          <li>
            <a routerLink="reservations" routerLinkActive="active">
              🍽️ {{ 'admin.nav.reservations' | translate }}
            </a>
          </li>
          <li>
            <a routerLink="menu" routerLinkActive="active">
              📖 {{ 'admin.nav.menu' | translate }}
            </a>
          </li>
        </ul>
        <a routerLink="/" class="sidebar-back">← {{ 'admin.back_site' | translate }}</a>
      </nav>
      <main class="admin-main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .admin-layout {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: calc(100vh - 70px);
    }
    .admin-sidebar {
      background: #0a0e16;
      border-right: 1px solid rgba(212,175,55,0.15);
      display: flex;
      flex-direction: column;
      padding: 1.5rem 0;
      position: sticky;
      top: 70px;
      height: calc(100vh - 70px);
      overflow-y: auto;
    }
    .sidebar-brand {
      color: #d4af37;
      font-size: 1.1rem;
      font-weight: 700;
      padding: 0 1.5rem 1.5rem;
      border-bottom: 1px solid rgba(212,175,55,0.1);
      margin-bottom: 0.75rem;
      font-family: 'Playfair Display', serif;
    }
    .sidebar-nav { list-style: none; padding: 0; margin: 0; flex: 1; }
    .sidebar-nav li { }
    .sidebar-nav a {
      display: block;
      padding: 0.75rem 1.5rem;
      color: #888;
      text-decoration: none;
      font-size: 0.9rem;
      transition: all 0.2s;
      border-left: 3px solid transparent;
    }
    .sidebar-nav a:hover { color: #e0e0e0; background: rgba(255,255,255,0.03); }
    .sidebar-nav a.active {
      color: #d4af37;
      background: rgba(212,175,55,0.06);
      border-left-color: #d4af37;
    }
    .sidebar-back {
      display: block;
      padding: 1rem 1.5rem;
      color: #666;
      text-decoration: none;
      font-size: 0.85rem;
      border-top: 1px solid rgba(255,255,255,0.05);
      margin-top: auto;
      transition: color 0.2s;
    }
    .sidebar-back:hover { color: #d4af37; }
    .admin-main { background: #0f141e; padding: 2.5rem; overflow-y: auto; }
    @media (max-width: 768px) {
      .admin-layout { grid-template-columns: 1fr; }
      .admin-sidebar { position: static; height: auto; flex-direction: row; flex-wrap: wrap; padding: 0.5rem; }
      .sidebar-brand { display: none; }
      .sidebar-nav { display: flex; flex: none; }
      .sidebar-nav a { padding: 0.5rem 0.75rem; font-size: 0.8rem; }
    }
  `],
})
export class AdminComponent {}
