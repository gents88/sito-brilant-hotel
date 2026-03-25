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
        <div class="footer-grid">
          <!-- Col 1: Brand -->
          <div class="footer-col">
            <div class="footer-logo">
              <i class="fas fa-gem"></i>
              <span>Hotel Brilant</span>
            </div>
            <p>{{ 'footer.aboutText' | translate }}</p>
            <div class="footer-social">
              <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
              <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
              <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
              <a href="#" aria-label="TripAdvisor"><i class="fab fa-tripadvisor"></i></a>
            </div>
          </div>

          <!-- Col 2: Quick Links -->
          <div class="footer-col">
            <h4>{{ 'footer.quickLinks' | translate }}</h4>
            <ul>
              <li><a routerLink="/">{{ 'nav.home' | translate }}</a></li>
              <li><a routerLink="/hotel">{{ 'nav.hotel' | translate }}</a></li>
              <li><a routerLink="/ristorante">{{ 'nav.restaurant' | translate }}</a></li>
              <li><a routerLink="/prenota">{{ 'nav.book' | translate }}</a></li>
            </ul>
          </div>

          <!-- Col 3: Contacts -->
          <div class="footer-col">
            <h4>{{ 'footer.contact' | translate }}</h4>
            <ul class="footer-contact">
              <li><i class="fas fa-map-marker-alt"></i>{{ 'footer.address' | translate }}</li>
              <li><i class="fas fa-phone"></i>{{ 'footer.phone' | translate }}</li>
              <li><i class="fas fa-envelope"></i>{{ 'footer.email' | translate }}</li>
            </ul>
          </div>

          <!-- Col 4: Hours -->
          <div class="footer-col">
            <h4>{{ 'restaurant.hours' | translate }}</h4>
            <ul class="footer-hours">
              <li><i class="fas fa-sun"></i>{{ 'restaurant.hoursLunch' | translate }}</li>
              <li><i class="fas fa-moon"></i>{{ 'restaurant.hoursDinner' | translate }}</li>
              <li><i class="fas fa-ban"></i>{{ 'restaurant.hoursClosed' | translate }}</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-container" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem">
          <p>&copy; {{ year }} Hotel Brilant. {{ 'footer.rights' | translate }}</p>
          <div class="footer-bottom-links">
            <a href="#">{{ 'footer.privacy' | translate }}</a>
            <a href="#">{{ 'footer.terms' | translate }}</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  year = new Date().getFullYear();
}
