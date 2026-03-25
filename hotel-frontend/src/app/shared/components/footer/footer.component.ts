import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <div class="footer-brand">
          <h3>🏨 Hotel Brilant</h3>
          <p>{{ 'footer.tagline' | translate }}</p>
          <p class="address">Bulevar Gjergj Fishta, Shengjin, Albania</p>
        </div>

        <div class="footer-links">
          <h4>{{ 'footer.navigation' | translate }}</h4>
          <ul>
            <li><a routerLink="/">{{ 'nav.home' | translate }}</a></li>
            <li><a routerLink="/hotel">{{ 'nav.hotel' | translate }}</a></li>
            <li><a routerLink="/ristorante">{{ 'nav.restaurant' | translate }}</a></li>
            <li><a routerLink="/prenota">{{ 'nav.book' | translate }}</a></li>
          </ul>
        </div>

        <div class="footer-contact">
          <h4>{{ 'footer.contact' | translate }}</h4>
          <p>📞 +355 22 123456</p>
          <p>✉️ info&#64;hotelbrilant.com</p>
          <p>🕐 24/7</p>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; {{ year }} Hotel Brilant. {{ 'footer.rights' | translate }}</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: #0a0e16;
      color: #aaa;
      border-top: 1px solid rgba(212, 175, 55, 0.15);
    }
    .footer-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 3rem 1.5rem 2rem;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 3rem;
    }
    .footer-brand h3 {
      color: #d4af37;
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      margin: 0 0 0.75rem;
    }
    .footer-brand p { margin: 0.35rem 0; font-size: 0.9rem; }
    .address { font-size: 0.85rem; color: #888; }
    .footer-links h4, .footer-contact h4 {
      color: #d4af37;
      margin: 0 0 1rem;
      font-size: 0.95rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .footer-links ul { list-style: none; padding: 0; margin: 0; }
    .footer-links li { margin-bottom: 0.5rem; }
    .footer-links a {
      color: #aaa;
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 0.2s;
    }
    .footer-links a:hover { color: #d4af37; }
    .footer-contact p { margin: 0.4rem 0; font-size: 0.9rem; }
    .footer-bottom {
      border-top: 1px solid rgba(255,255,255,0.05);
      text-align: center;
      padding: 1.25rem;
      font-size: 0.8rem;
      color: #666;
    }
    @media (max-width: 768px) {
      .footer-container {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }
  `],
})
export class FooterComponent {
  year = new Date().getFullYear();
}
