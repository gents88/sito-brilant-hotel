import { Component, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="text-center" style="margin-bottom:1.5rem;">
          <i class="fas fa-gem" style="font-size:2rem;color:var(--accent);margin-bottom:0.5rem;display:block;"></i>
          <h2>{{ 'auth.signupTitle' | translate }}</h2>
          <p class="auth-subtitle">{{ 'auth.signupSubtitle' | translate }}</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label class="form-label">{{ 'auth.name' | translate }} *</label>
            <input formControlName="name" type="text" class="form-control"
                   [class.error]="form.get('name')!.invalid && form.get('name')!.touched">
            @if (form.get('name')!.invalid && form.get('name')!.touched) {
              <span class="form-error">{{ 'form.required' | translate }}</span>
            }
          </div>
          <div class="form-group">
            <label class="form-label">{{ 'auth.email' | translate }} *</label>
            <input formControlName="email" type="email" class="form-control"
                   [class.error]="form.get('email')!.invalid && form.get('email')!.touched"
                   autocomplete="email">
          </div>
          <div class="form-group">
            <label class="form-label">{{ 'auth.phone' | translate }}</label>
            <input formControlName="phone" type="tel" class="form-control">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">{{ 'auth.password' | translate }} *</label>
              <input formControlName="password" type="password" class="form-control"
                     autocomplete="new-password">
              @if (form.get('password')?.errors?.['minlength'] && form.get('password')!.touched) {
                <span class="form-error">{{ 'form.passwordMin' | translate }}</span>
              }
            </div>
            <div class="form-group">
              <label class="form-label">{{ 'auth.confirmPassword' | translate }} *</label>
              <input formControlName="confirmPassword" type="password" class="form-control"
                     autocomplete="new-password">
              @if (form.errors?.['mismatch'] && form.get('confirmPassword')!.touched) {
                <span class="form-error">{{ 'auth.errorPassMatch' | translate }}</span>
              }
            </div>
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
              <i class="fas fa-user-plus"></i>
            }
            {{ 'auth.signup' | translate }}
          </button>
        </form>
        <div class="auth-footer">
          <p>{{ 'auth.hasAccount' | translate }}
            <a routerLink="/login">{{ 'auth.login' | translate }}</a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private fb     = inject(FormBuilder);

  loading = signal(false);
  error   = signal('');

  form = this.fb.group(
    {
      name:            ['', Validators.required],
      email:           ['', [Validators.required, Validators.email]],
      phone:           [''],
      password:        ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    {
      validators: (g: AbstractControl) => {
        const p = g.get('password')?.value;
        const c = g.get('confirmPassword')?.value;
        return p === c ? null : { mismatch: true };
      },
    },
  );

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { name, email, password } = this.form.value;
    this.auth.signup(name!, email!, password!).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Errore durante la registrazione');
        this.loading.set(false);
      },
    });
  }
}
