import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { CommonService } from './common.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'auth_token';
  private inactivityTimer: any;
  private readonly timeoutDuration = 10 * 60 * 1000; // 3 minutes

  constructor(private router: Router, private commonService: CommonService) {
    this.initializeActivityTracking();
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.resetInactivityTimer(); // Start/reset timer on login
  }

  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  getManulLogout() {
  localStorage.setItem('manualLogout', 'true');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Record logout in DB (fire-and-forget) — used by Active Users screen
  recordLogout(): void {
    const userName = sessionStorage.getItem('username');
    if (userName) {
      try {
        this.commonService.recordLogout(userName).subscribe({ complete: () => {}, error: () => {} });
      } catch { /* never block logout */ }
    }
  }

  logout(): void {
    this.recordLogout();
    this.clearToken();
    this.stopInactivityTimer();
    this.router.navigate(['/login']);
  }

  // === Inactivity Timer Management ===

  private initializeActivityTracking(): void {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];

    events.forEach(event => {
      window.addEventListener(event, () => {
        if (this.isAuthenticated()) {
          this.resetInactivityTimer();
        }
      });
    });

    // Start timer immediately if already logged in
    if (this.isAuthenticated()) {
      this.resetInactivityTimer();
    }
  }

  private resetInactivityTimer(): void {
    this.stopInactivityTimer();
    this.inactivityTimer = setTimeout(() => {
      this.logout();
    }, this.timeoutDuration);
  }

  private stopInactivityTimer(): void {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
    }
  }
}
