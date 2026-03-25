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
        <div class="text-center" style="margin-bottom:1.5rem;">
          <i class="fas fa-gem" style="font-size:2rem;color:var(--accent);margin-bottom:0.5rem;display:block;"></i>
          <h2>{{ 'auth.loginTitle' | translate }}</h2>
          <p class="auth-subtitle">{{ 'auth.loginSubtitle' | translate }}</p>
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
