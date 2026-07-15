import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginResponse } from '../models/auth';
import { AuthApi } from './auth-api';
import { TokenStore } from './token-store';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authApi = inject(AuthApi);
  private readonly tokenStore = inject(TokenStore);
  private readonly router = inject(Router);

  login(username: string, password: string): Observable<LoginResponse> {
    return this.authApi.login({ username, password }).pipe(
      tap(response => this.tokenStore.setSession(response.token, response.expiresAtUtc, response.username))
    );
  }

  logout(returnUrl?: string): void {
    this.tokenStore.clear();
    void this.router.navigate(['/login'], returnUrl ? { queryParams: { returnUrl } } : undefined);
  }

  isAuthenticated(): boolean {
    return this.tokenStore.isAuthenticated();
  }

  getUsername(): string | null {
    return this.tokenStore.getUsername();
  }
}
