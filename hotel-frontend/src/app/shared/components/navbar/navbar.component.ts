import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule, NgClass],
  template: `
    <nav class="navbar">
      <div class="nav-container">
        <a routerLink="/" class="nav-brand">
          <span class="brand-icon">🏨</span>
          <span class="brand-name">Hotel Brilant</span>
        </a>

        <button class="nav-toggle" (click)="menuOpen = !menuOpen" aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>

        <ul class="nav-links" [ngClass]="{ open: menuOpen }">
          <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="menuOpen = false">{{ 'nav.home' | translate }}</a></li>
          <li><a routerLink="/hotel" routerLinkActive="active" (click)="menuOpen = false">{{ 'nav.hotel' | translate }}</a></li>
          <li><a routerLink="/ristorante" routerLinkActive="active" (click)="menuOpen = false">{{ 'nav.restaurant' | translate }}</a></li>
          <li><a routerLink="/prenota" routerLinkActive="active" (click)="menuOpen = false">{{ 'nav.book' | translate }}</a></li>
          @if (auth.isAdmin()) {
            <li><a routerLink="/admin" routerLinkActive="active" (click)="menuOpen = false">{{ 'nav.admin' | translate }}</a></li>
          }
        </ul>

        <div class="nav-actions">
          <div class="lang-switcher">
            @for (lang of langs; track lang.code) {
              <button
                class="lang-btn"
                [ngClass]="{ active: currentLang === lang.code }"
                (click)="switchLang(lang.code)"
              >{{ lang.label }}</button>
            }
          </div>

          @if (auth.isAuthenticated()) {
            <span class="user-name">{{ auth.currentUser()?.name }}</span>
            <button class="btn-logout" (click)="auth.logout()">{{ 'nav.logout' | translate }}</button>
          } @else {
            <a routerLink="/login" class="btn-login">{{ 'nav.login' | translate }}</a>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: rgba(15, 20, 30, 0.97);
      backdrop-filter: blur(10px);
      position: sticky;
      top: 0;
      z-index: 1000;
      border-bottom: 1px solid rgba(212, 175, 55, 0.2);
    }
    .nav-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 1.5rem;
      display: flex;
      align-items: center;
      height: 70px;
      gap: 2rem;
    }
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: #d4af37;
      font-family: 'Playfair Display', serif;
      font-size: 1.3rem;
      font-weight: 700;
      white-space: nowrap;
    }
    .nav-links {
      display: flex;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: 0.25rem;
      flex: 1;
    }
    .nav-links a {
      display: block;
      padding: 0.5rem 0.9rem;
      color: #ccc;
      text-decoration: none;
      font-size: 0.9rem;
      letter-spacing: 0.03em;
      border-radius: 4px;
      transition: all 0.2s;
    }
    .nav-links a:hover, .nav-links a.active {
      color: #d4af37;
      background: rgba(212, 175, 55, 0.08);
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-left: auto;
    }
    .lang-switcher {
      display: flex;
      gap: 4px;
    }
    .lang-btn {
      padding: 3px 8px;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 3px;
      color: #aaa;
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .lang-btn.active, .lang-btn:hover {
      border-color: #d4af37;
      color: #d4af37;
    }
    .user-name {
      color: #d4af37;
      font-size: 0.85rem;
    }
    .btn-login {
      padding: 0.4rem 1.2rem;
      background: #d4af37;
      color: #0f141e;
      text-decoration: none;
      border-radius: 4px;
      font-size: 0.85rem;
      font-weight: 600;
      transition: background 0.2s;
    }
    .btn-login:hover { background: #c9a227; }
    .btn-logout {
      padding: 0.4rem 1rem;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      color: #ccc;
      border-radius: 4px;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-logout:hover { border-color: #e74c3c; color: #e74c3c; }
    .nav-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
    }
    .nav-toggle span {
      display: block;
      width: 22px;
      height: 2px;
      background: #d4af37;
      border-radius: 2px;
    }
    @media (max-width: 768px) {
      .nav-toggle { display: flex; }
      .nav-links {
        display: none;
        position: absolute;
        top: 70px;
        left: 0;
        right: 0;
        background: rgba(15,20,30,0.98);
        flex-direction: column;
        padding: 1rem;
        border-bottom: 1px solid rgba(212,175,55,0.2);
      }
      .nav-links.open { display: flex; }
      .nav-actions { gap: 0.5rem; }
      .lang-switcher { display: none; }
    }
  `],
})
export class NavbarComponent {
  auth = inject(AuthService);
  translate = inject(TranslateService);
  menuOpen = false;

  langs = [
    { code: 'it', label: 'IT' },
    { code: 'en', label: 'EN' },
    { code: 'es', label: 'ES' },
    { code: 'fr', label: 'FR' },
    { code: 'sq', label: 'SQ' },
  ];

  get currentLang() {
    return this.translate.currentLang || 'it';
  }

  switchLang(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }
}
