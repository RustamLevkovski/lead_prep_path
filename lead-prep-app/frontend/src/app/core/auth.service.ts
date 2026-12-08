import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { firstValueFrom } from 'rxjs';
import { FIREBASE_CONFIG } from './firebase.config';
import { AuthUserProfile } from './models';

export type AccessState = 'loading' | 'unauthenticated' | 'authorized' | 'denied';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly app: FirebaseApp;
  readonly auth: Auth;

  readonly firebaseUser = signal<User | null>(null);
  readonly profile = signal<AuthUserProfile | null>(null);
  readonly accessState = signal<AccessState>('loading');
  readonly deniedEmail = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly busy = signal<boolean>(false);

  readonly isAuthorized = computed(() => this.accessState() === 'authorized');
  readonly isAdmin = computed(() => Boolean(this.profile()?.isAdmin));

  private readyResolve!: () => void;
  private readonly readyPromise: Promise<void>;
  private isReady = false;

  constructor() {
    this.app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    this.auth = getAuth(this.app);

    this.readyPromise = new Promise<void>((resolve) => {
      this.readyResolve = resolve;
    });

    onAuthStateChanged(this.auth, async (user) => {
      this.firebaseUser.set(user);
      if (!user) {
        this.profile.set(null);
        this.deniedEmail.set(null);
        this.accessState.set('unauthenticated');
      } else {
        await this.verifyWhitelistWithBackend(user);
      }

      if (!this.isReady) {
        this.isReady = true;
        this.readyResolve();
      }
    });
  }

  waitUntilReady(): Promise<void> {
    return this.isReady ? Promise.resolve() : this.readyPromise;
  }

  async getIdToken(forceRefresh = false): Promise<string | null> {
    const user = this.auth.currentUser;
    if (!user) return null;
    return user.getIdToken(forceRefresh);
  }

  async signInWithGoogle(): Promise<void> {
    this.busy.set(true);
    this.errorMessage.set(null);
    this.deniedEmail.set(null);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(this.auth, provider);
      await this.verifyWhitelistWithBackend(cred.user);

      if (this.accessState() === 'authorized') {
        await this.router.navigateByUrl('/');
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.';
      this.errorMessage.set(message);
    } finally {
      this.busy.set(false);
    }
  }

  async verifyWhitelistWithBackend(user: User): Promise<void> {
    this.accessState.set('loading');
    this.errorMessage.set(null);

    try {
      const token = await user.getIdToken(true);
      const profile = await firstValueFrom(
        this.http.get<AuthUserProfile>('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      this.profile.set(profile);
      this.deniedEmail.set(null);
      this.accessState.set('authorized');
    } catch (err: unknown) {
      this.profile.set(null);
      if (err instanceof HttpErrorResponse && err.status === 403) {
        const body = err.error as { email?: string; message?: string } | null;
        this.deniedEmail.set(body?.email || user.email || null);
        this.errorMessage.set(
          body?.message ||
            'Access restricted: your Google account is not on the approved whitelist.',
        );
        this.accessState.set('denied');
      } else {
        this.errorMessage.set(
          'Could not verify your session with the NestJS backend. Ensure the API server is running on port 3000.',
        );
        this.accessState.set('unauthenticated');
      }
    }
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
    this.profile.set(null);
    this.deniedEmail.set(null);
    this.errorMessage.set(null);
    this.accessState.set('unauthenticated');
    await this.router.navigateByUrl('/login');
  }
}
