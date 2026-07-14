import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenStore {
  private readonly storageKey = 'gc_token';

  get(): string | null {
    return localStorage.getItem(this.storageKey);
  }

  set(token: string): void {
    localStorage.setItem(this.storageKey, token);
  }

  clear(): void {
    localStorage.removeItem(this.storageKey);
  }

  hasToken(): boolean {
    return !!this.get();
  }
}
