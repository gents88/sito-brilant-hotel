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
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.auth.fetchProfile(token).subscribe({
      next: (user) => {
        this.auth.loginWithToken(token, user);
        this.router.navigate([user.role === 'admin' ? '/admin' : '/']);
      },
      error: () => this.router.navigate(['/login']),
    });
  }
}
