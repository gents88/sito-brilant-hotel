import { Component, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="text-center" style="margin-bottom:1.5rem;">
          <i class="fas fa-gem" style="font-size:2rem;color:var(--accent);margin-bottom:0.5rem;display:block;"></i>
          <h1>{{ 'auth.loginTitle' | translate }}</h1>
          <p class="auth-subtitle">{{ 'auth.loginSubtitle' | translate }}</p>
        </div>

        <!-- Social Login -->
        <div style="display:flex;flex-direction:column;gap:0.75rem;margin-bottom:1.5rem;">
          <a [href]="googleAuthUrl" class="btn btn-outline btn-block" style="display:flex;align-items:center;justify-content:center;gap:0.6rem;font-weight:600;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {{ 'auth.loginGoogle' | translate }}
          </a>
          <a [href]="facebookAuthUrl" class="btn btn-block" style="display:flex;align-items:center;justify-content:center;gap:0.6rem;font-weight:600;background:#1877F2;color:#fff;border-color:#1877F2;">
            <i class="fab fa-facebook-f"></i>
            {{ 'auth.loginFacebook' | translate }}
          </a>
        </div>

        <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:1.5rem;">
          <div style="flex:1;height:1px;background:var(--border);"></div>
          <span style="font-size:0.8rem;color:var(--text-secondary);white-space:nowrap;">{{ 'auth.orEmail' | translate }}</span>
          <div style="flex:1;height:1px;background:var(--border);"></div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label">{{ 'auth.email' | translate }}</label>
            <input formControlName="email" type="email" class="form-control"
                   [class.error]="form.get('email')!.invalid && form.get('email')!.touched"
                   placeholder="email@example.com" autocomplete="email">
          </div>
          <div class="form-group">
            <label class="form-label">{{ 'auth.password' | translate }}</label>
            <input formControlName="password" type="password" class="form-control"
                   placeholder="••••••••" autocomplete="current-password">
          </div>
          @if (error()) {
            <div style="color:var(--danger);font-size:0.875rem;margin-bottom:1rem;">
              <i class="fas fa-exclamation-triangle"></i> {{ error() }}
            </div>
          }
          <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="form.invalid || loading()">
            @if (loading()) {
              <i class="fas fa-spinner fa-spin"></i>
            } @else {
              <i class="fas fa-sign-in-alt"></i>
            }
            {{ 'auth.login' | translate }}
          </button>
        </form>
        <div class="auth-footer">
          <p>{{ 'auth.noAccount' | translate }}
            <a routerLink="/register">{{ 'auth.signup' | translate }}</a>
          </p>
        </div>
        <div style="margin-top:1.5rem;padding:1rem;background:var(--bg-secondary);border-radius:var(--radius-md);font-size:0.82rem;color:var(--text-secondary);">
          <strong>Demo Admin:</strong> admin@hotelbrilant.com / admin123<br>
          <strong>Demo User:</strong> guest@example.com / guest123
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private fb     = inject(FormBuilder);

  loading = signal(false);
  error   = signal('');

  readonly googleAuthUrl   = `${environment.apiUrl}/auth/google`;
  readonly facebookAuthUrl = `${environment.apiUrl}/auth/facebook`;

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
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

