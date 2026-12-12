import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse, User } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);

  readonly currentUser = this._user.asReadonly();
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        this._user.set(JSON.parse(stored));
      } catch {
        this.clearSession();
      }
    }
  }

  signup(name: string, email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/signup`, { name, email, password })
      .pipe(tap((res) => this.saveSession(res)));
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap((res) => this.saveSession(res)));
  }

  /** Called by the OAuth callback component after receiving token from URL */
  loginWithToken(token: string, user: User) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this._user.set(user);
  }

  /** Scambia il codice monouso del login social con il token (il token non passa dall'URL) */
  exchangeLoginCode(code: string) {
    return this.http.post<{ token: string }>(`${environment.apiUrl}/auth/exchange`, { code });
  }

  /** Fetch the logged-in user profile (used after OAuth callback) */
  fetchProfile(token: string) {
    return this.http.get<User>(`${environment.apiUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/']);
  }

  isAuthenticated(): boolean {
    return !!this._user() && !!localStorage.getItem('token');
  }

  private saveSession(res: AuthResponse) {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    this._user.set(res.user);
  }

  private clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this._user.set(null);
  }
}

