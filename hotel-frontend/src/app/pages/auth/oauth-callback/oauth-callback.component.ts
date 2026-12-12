import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  template: `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:1rem;">
      <div class="loading-spinner" style="border-top-color:var(--primary);width:48px;height:48px;border-width:4px;"></div>
      <p style="color:var(--text-secondary);">Completing sign-in...</p>
    </div>
  `,
})
export class OAuthCallbackComponent implements OnInit {
  private route  = inject(ActivatedRoute);
  private router = inject(Router);
  private auth   = inject(AuthService);

  ngOnInit() {
    const code = this.route.snapshot.queryParamMap.get('code');
    if (!code) {
      this.router.navigate(['/login']);
      return;
    }

    // Togli subito il codice dall'indirizzo (cronologia del browser) e scambialo con il token.
    this.router.navigate([], { replaceUrl: true, queryParams: {} });

    this.auth.exchangeLoginCode(code).subscribe({
      next: ({ token }) =>
        this.auth.fetchProfile(token).subscribe({
          next: (user) => {
            this.auth.loginWithToken(token, user);
            this.router.navigate([user.role === 'admin' ? '/admin' : '/']);
          },
          error: () => this.router.navigate(['/login']),
        }),
      error: () => this.router.navigate(['/login']),
    });
  }
}
