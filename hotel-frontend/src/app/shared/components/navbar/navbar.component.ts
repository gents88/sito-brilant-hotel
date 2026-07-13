import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule, NgClass],
  template: `
    <nav class="navbar" [ngClass]="{ scrolled: scrolled(), solid: !isHome() }">
      <div class="nav-container">
        <a routerLink="/" class="nav-logo">
          <i class="fas fa-gem"></i>
          <span>Hotel Brilant</span>
        </a>

        <ul class="nav-links" [ngClass]="{ open: menuOpen() }">
          <li>
            <a routerLink="/" routerLinkActive="active"
               [routerLinkActiveOptions]="{ exact: true }"
               (click)="close()">{{ 'nav.home' | translate }}</a>
          </li>
          <li>
            <a routerLink="/hotel" routerLinkActive="active"
               (click)="close()">{{ 'nav.hotel' | translate }}</a>
          </li>
          <li>
            <a routerLink="/ristorante" routerLinkActive="active"
               (click)="close()">{{ 'nav.restaurant' | translate }}</a>
          </li>
          <li>
            <a routerLink="/prenota" routerLinkActive="active"
               class="nav-cta btn btn-accent btn-sm"
               (click)="close()">{{ 'nav.book' | translate }}</a>
          </li>

          @if (auth.isAuthenticated()) {
            <li class="user-dropdown">
              <button class="user-dropdown-btn" (click)="userOpen.set(!userOpen())">
                <i class="fas fa-user-circle"></i>
                <span>{{ auth.currentUser()?.name }}</span>
                <i class="fas fa-chevron-down" style="font-size:0.7rem"></i>
              </button>
              <div class="user-dropdown-content" [ngClass]="{ show: userOpen() }">
                <a routerLink="/prenotazioni" (click)="close(); userOpen.set(false)">
                  <i class="fas fa-calendar-check"></i>
                  {{ 'nav.myBookings' | translate }}
                </a>
                @if (auth.isAdmin()) {
                  <a routerLink="/admin" (click)="close(); userOpen.set(false)">
                    <i class="fas fa-cog"></i>
                    {{ 'nav.admin' | translate }}
                  </a>
                }
                <hr>
                <a href="#" (click)="$event.preventDefault(); auth.logout(); close()">
                  <i class="fas fa-sign-out-alt"></i>
                  {{ 'nav.logout' | translate }}
                </a>
              </div>
            </li>
          } @else {
            <li>
              <a routerLink="/login" routerLinkActive="active"
                 (click)="close()">{{ 'nav.login' | translate }}</a>
            </li>
          }

          <li class="lang-dropdown">
            <button class="lang-dropdown-btn" (click)="langOpen.set(!langOpen())">
              <span>{{ currentLangFlag }}</span>
              <span>{{ currentLang.toUpperCase() }}</span>
              <i class="fas fa-chevron-down" style="font-size:0.7rem"></i>
            </button>
            <div class="lang-dropdown-content" [ngClass]="{ show: langOpen() }">
              @for (lang of langs; track lang.code) {
                <a href="#"
                   [ngClass]="{ active: currentLang === lang.code }"
                   (click)="$event.preventDefault(); switchLang(lang.code); langOpen.set(false)">
                  <span style="margin-right:6px">{{ lang.flag }}</span>{{ lang.label }}
                </a>
              }
            </div>
          </li>
        </ul>

        <button class="nav-toggle" [ngClass]="{ active: menuOpen() }"
                (click)="menuOpen.set(!menuOpen())" aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>

    @if (menuOpen()) {
      <div style="position:fixed;inset:0;z-index:998;background:rgba(0,0,0,0.4)"
           (click)="close()"></div>
    }
  `,
})
export class NavbarComponent {
  auth      = inject(AuthService);
  router    = inject(Router);
  translate = inject(TranslateService);

  scrolled = signal(false);
  menuOpen = signal(false);
  userOpen = signal(false);
  langOpen = signal(false);

  langs = [
    { code: 'it', label: 'Italiano', flag: '🇮🇹' },
    { code: 'en', label: 'English',  flag: '🇬🇧' },
    { code: 'es', label: 'Español',  flag: '🇪🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'sq', label: 'Shqip',    flag: '🇦🇱' },
    { code: 'sr', label: 'Srpski',   flag: '🇷🇸' },
    { code: 'uk', label: 'Українська', flag: '🇺🇦' },
    { code: 'pl', label: 'Polski',   flag: '🇵🇱' },
    { code: 'de', label: 'Deutsch',  flag: '🇩🇪' },
  ];

  get currentLang() { return this.translate.currentLang || 'it'; }
  get currentLangFlag() { return this.langs.find(l => l.code === this.currentLang)?.flag ?? '🌐'; }
  isHome() { return this.router.url === '/'; }

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 50); }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event) {
    const t = e.target as HTMLElement;
    if (!t.closest('.user-dropdown')) this.userOpen.set(false);
    if (!t.closest('.lang-dropdown'))  this.langOpen.set(false);
  }

  close() { this.menuOpen.set(false); }

  switchLang(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
  }
}
