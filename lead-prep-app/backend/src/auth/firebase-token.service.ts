import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as jwt from 'jsonwebtoken';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture?: string;
  provider: string;
}

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

@Injectable()
export class FirebaseTokenService {
  private readonly logger = new Logger(FirebaseTokenService.name);
  private readonly projectId: string;
  private adminInitialized = false;
  private cachedCerts: Record<string, string> = {};
  private certsExpiresAt = 0;

  constructor() {
    this.projectId = process.env.FIREBASE_PROJECT_ID || 'aurora-arena-poc';
    this.tryInitFirebaseAdmin();
  }

  private tryInitFirebaseAdmin(): void {
    try {
      if (admin.apps.length > 0) {
        this.adminInitialized = true;
        return;
      }

      if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
        const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
        admin.initializeApp({
          credential: admin.credential.cert(parsed),
          projectId: this.projectId,
        });
        this.adminInitialized = true;
        this.logger.log(`Firebase Admin initialized via FIREBASE_SERVICE_ACCOUNT_JSON (${this.projectId})`);
        return;
      }

      if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        admin.initializeApp({
          credential: admin.credential.applicationDefault(),
          projectId: this.projectId,
        });
        this.adminInitialized = true;
        this.logger.log(`Firebase Admin initialized via GOOGLE_APPLICATION_CREDENTIALS (${this.projectId})`);
        return;
      }

      this.logger.log(
        `No service account JSON configured; verifying Firebase RS256 ID tokens via Google public X.509 certs for project "${this.projectId}".`,
      );
    } catch (err) {
      this.logger.warn(`Firebase Admin init skipped, falling back to Google X.509 verification: ${String(err)}`);
    }
  }

  async verifyIdToken(idToken: string): Promise<AuthenticatedUser> {
    if (!idToken || idToken.trim().length < 20) {
      throw new UnauthorizedException('Missing or malformed Firebase ID token.');
    }

    if (this.adminInitialized) {
      try {
        const decoded = await admin.auth().verifyIdToken(idToken, true);
        return this.toAuthenticatedUser(decoded as unknown as Record<string, unknown>);
      } catch (err) {
        throw new UnauthorizedException(`Invalid or expired Firebase token: ${err instanceof Error ? err.message : 'verification failed'}`);
      }
    }

    return this.verifyWithGoogleCerts(idToken);
  }

  private async verifyWithGoogleCerts(idToken: string): Promise<AuthenticatedUser> {
    const decodedComplete = jwt.decode(idToken, { complete: true });
    if (!decodedComplete || typeof decodedComplete === 'string') {
      throw new UnauthorizedException('Invalid JWT structure.');
    }

    const { header } = decodedComplete;
    if (header.alg !== 'RS256' || !header.kid) {
      throw new UnauthorizedException('Unsupported token algorithm or missing key ID.');
    }

    const certs = await this.getGooglePublicCerts();
    let cert = certs[header.kid];
    if (!cert) {
      // Force refresh once in case Google rotated keys
      const refreshed = await this.getGooglePublicCerts(true);
      cert = refreshed[header.kid];
    }

    if (!cert) {
      throw new UnauthorizedException('Firebase signing key not recognized.');
    }

    try {
      const payload = jwt.verify(idToken, cert, {
        algorithms: ['RS256'],
        audience: this.projectId,
        issuer: `https://securetoken.google.com/${this.projectId}`,
      }) as Record<string, unknown>;

      if (typeof payload.sub !== 'string' || !payload.sub) {
        throw new UnauthorizedException('Token missing subject (uid).');
      }

      return this.toAuthenticatedUser(payload);
    } catch (err) {
      throw new UnauthorizedException(`Firebase token verification failed: ${err instanceof Error ? err.message : 'unauthorized'}`);
    }
  }

  private toAuthenticatedUser(payload: Record<string, unknown>): AuthenticatedUser {
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const emailVerified = Boolean(payload.email_verified);
    const firebaseClaim = (payload.firebase as Record<string, unknown> | undefined) || {};
    const provider = String(firebaseClaim.sign_in_provider || 'google.com');

    if (!email) {
      throw new UnauthorizedException('Authenticated Google account did not provide an email address.');
    }
    if (!emailVerified) {
      throw new UnauthorizedException('Your Google email address must be verified to access this workspace.');
    }

    return {
      uid: String(payload.uid || payload.sub),
      email,
      emailVerified,
      name: String(payload.name || email.split('@')[0]),
      picture: typeof payload.picture === 'string' ? payload.picture : undefined,
      provider,
    };
  }

  private async getGooglePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
    const now = Date.now();
    if (!forceRefresh && this.certsExpiresAt > now && Object.keys(this.cachedCerts).length > 0) {
      return this.cachedCerts;
    }

    const response = await fetch(GOOGLE_CERTS_URL);
    if (!response.ok) {
      throw new UnauthorizedException('Unable to fetch Google Firebase public certificates.');
    }

    const cacheControl = response.headers.get('cache-control') || '';
    const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
    const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

    this.cachedCerts = (await response.json()) as Record<string, string>;
    this.certsExpiresAt = now + maxAgeSec * 1000;
    return this.cachedCerts;
  }
}
