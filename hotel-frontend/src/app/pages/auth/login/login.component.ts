import { Component, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">🏨 Hotel Brilant</div>
        <h1>{{ 'auth.login_title' | translate }}</h1>
        <p class="auth-sub">{{ 'auth.login_sub' | translate }}</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label>{{ 'form.email' | translate }}</label>
            <input formControlName="email" type="email" [placeholder]="'form.email_ph' | translate" autocomplete="email" />
            @if (form.get('email')?.invalid && form.get('email')?.touched) {
              <span class="error">{{ 'form.email_invalid' | translate }}</span>
            }
          </div>
          <div class="form-group">
            <label>{{ 'form.password' | translate }}</label>
            <input formControlName="password" type="password" [placeholder]="'form.password_ph' | translate" autocomplete="current-password" />
          </div>

          @if (error()) {
            <div class="error-msg">⚠️ {{ error() }}</div>
          }

          <button type="submit" class="btn-submit" [disabled]="form.invalid || loading()">
            @if (loading()) { ⏳ } @else { 🔑 }
            {{ 'auth.login_btn' | translate }}
          </button>
        </form>

        <p class="auth-footer">
          {{ 'auth.no_account' | translate }}
          <a routerLink="/register">{{ 'auth.register_link' | translate }}</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 140px);
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f141e, #1a2035);
      padding: 2rem;
    }
    .auth-card {
      background: #131825;
      border: 1px solid rgba(212,175,55,0.2);
      border-radius: 16px;
      padding: 3rem;
      width: 100%;
      max-width: 420px;
    }
    .auth-brand { color: #d4af37; font-family: 'Playfair Display', serif; font-size: 1.3rem; font-weight: 700; margin-bottom: 1.5rem; text-align: center; }
    h1 { color: #fff; font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 0 0 0.5rem; text-align: center; }
    .auth-sub { color: #888; text-align: center; font-size: 0.9rem; margin-bottom: 2rem; }
    form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group label { color: #aaa; font-size: 0.85rem; }
    .form-group input {
      background: #0f141e;
      border: 1px solid rgba(212,175,55,0.15);
      border-radius: 8px;
      padding: 0.75rem 1rem;
      color: #e0e0e0;
      font-size: 0.9rem;
      transition: border-color 0.2s;
    }
    .form-group input:focus { outline: none; border-color: rgba(212,175,55,0.5); }
    .error { color: #e74c3c; font-size: 0.75rem; }
    .error-msg { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.3); color: #e74c3c; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.875rem; }
    .btn-submit {
      padding: 0.9rem;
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
    .auth-footer { text-align: center; color: #888; font-size: 0.875rem; margin-top: 1.5rem; }
    .auth-footer a { color: #d4af37; text-decoration: none; }
  `],
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loading = signal(false);
  error = signal('');

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigate([res.user.role === 'admin' ? '/admin' : '/']);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Credenziali non valide');
        this.loading.set(false);
      },
    });
  }
}
