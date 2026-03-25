import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { ChatbotComponent } from './shared/components/chatbot/chatbot.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ChatbotComponent],
  template: `
    <div class="loading-screen" [class.hidden]="!loading()">
      <div class="loading-content">
        <div class="loading-logo">
          <i class="fas fa-gem"></i>
          <span>Hotel Brilant</span>
        </div>
        <div class="loading-spinner"></div>
      </div>
    </div>
    <app-navbar />
    <main class="main-content">
      <router-outlet />
    </main>
    <app-footer />
    <app-chatbot />
    <div class="toast-container" id="toast-container"></div>
  `,
})
export class AppComponent implements OnInit {
  loading = signal(true);

  constructor(private translate: TranslateService) {}

  ngOnInit() {
    const saved = localStorage.getItem('lang') || 'it';
    this.translate.setDefaultLang('it');
    this.translate.use(saved);
    setTimeout(() => this.loading.set(false), 800);
  }
}
