import { Injectable, computed, signal } from '@angular/core';

export interface AuthSession {
  token: string;
  expiresAtUtc: string;
  username: string;
}

@Injectable({ providedIn: 'root' })
export class TokenStore {
  private readonly storageKey = 'gc_session';
  private readonly session = signal<AuthSession | null>(this.load());
  readonly authenticated = computed(() => {
    const session = this.session();
    return !!session?.token && new Date(session.expiresAtUtc).getTime() > Date.now();
  });

  get(): string | null {
    return this.session()?.token ?? null;
  }

  setSession(token: string, expiresAtUtc: string, username: string): void {
    const session = { token, expiresAtUtc, username };
    localStorage.setItem(this.storageKey, JSON.stringify(session));
    this.session.set(session);
  }

  clear(): void {
    localStorage.removeItem(this.storageKey);
    this.session.set(null);
  }

  isAuthenticated(): boolean {
    return this.authenticated();
  }

  getUsername(): string | null {
    return this.session()?.username ?? null;
  }

  private load(): AuthSession | null {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return null;

    try {
      const session = JSON.parse(raw) as Partial<AuthSession>;
      if (typeof session.token !== 'string' || typeof session.expiresAtUtc !== 'string' || typeof session.username !== 'string') {
        localStorage.removeItem(this.storageKey);
        return null;
      }
      return { token: session.token, expiresAtUtc: session.expiresAtUtc, username: session.username };
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }
}
