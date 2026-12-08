import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';

/**
 * Dual-mode Cloud Firestore connector for NestJS:
 * 1. If Firebase Admin SDK is initialized (via FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS),
 *    uses native admin.firestore().
 * 2. Otherwise, uses the official Cloud Firestore REST v1 API authenticated with the user's verified
 *    Firebase ID Token so Firestore persistence works out-of-the-box with zero service-account JSON.
 */
@Injectable()
export class FirestoreDbService {
  private readonly logger = new Logger(FirestoreDbService.name);
  readonly projectId: string;

  constructor() {
    this.projectId = process.env.FIREBASE_PROJECT_ID || 'aurora-arena-poc';
  }

  private getAdminDb(): admin.firestore.Firestore | null {
    if (admin.apps.length > 0) {
      return admin.firestore();
    }
    return null;
  }

  getMode(): 'firebase-admin' | 'firestore-rest' {
    return this.getAdminDb() ? 'firebase-admin' : 'firestore-rest';
  }

  private docUrl(collection: string, docId: string): string {
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      this.projectId,
    )}/databases/(default)/documents/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`;
  }

  private collectionUrl(collection: string, pageSize = 300): string {
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      this.projectId,
    )}/databases/(default)/documents/${encodeURIComponent(collection)}?pageSize=${pageSize}`;
  }

  async getDoc<T = Record<string, unknown>>(
    collection: string,
    docId: string,
    idToken?: string,
  ): Promise<T | null> {
    const adminDb = this.getAdminDb();
    if (adminDb) {
      const snap = await adminDb.collection(collection).doc(docId).get();
      return snap.exists ? (snap.data() as T) : null;
    }

    if (!idToken) return null;
    try {
      const res = await fetch(this.docUrl(collection, docId), {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (res.status === 404) return null;
      if (!res.ok) {
        this.logger.warn(`Firestore REST GET ${collection}/${docId} failed (${res.status})`);
        return null;
      }
      const json = (await res.json()) as { fields?: Record<string, unknown> };
      return json.fields ? (this.fromFirestoreFields(json.fields) as T) : null;
    } catch (err) {
      this.logger.warn(`Firestore REST GET error: ${String(err)}`);
      return null;
    }
  }

  async setDoc(
    collection: string,
    docId: string,
    data: Record<string, unknown>,
    idToken?: string,
  ): Promise<boolean> {
    const adminDb = this.getAdminDb();
    if (adminDb) {
      await adminDb.collection(collection).doc(docId).set(data, { merge: true });
      return true;
    }

    if (!idToken) return false;
    try {
      const res = await fetch(this.docUrl(collection, docId), {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fields: this.toFirestoreFields(data) }),
      });
      if (!res.ok) {
        const text = await res.text();
        this.logger.warn(`Firestore REST PATCH ${collection}/${docId} failed (${res.status}): ${text.slice(0, 200)}`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.warn(`Firestore REST PATCH error: ${String(err)}`);
      return false;
    }
  }

  async deleteDoc(collection: string, docId: string, idToken?: string): Promise<boolean> {
    const adminDb = this.getAdminDb();
    if (adminDb) {
      await adminDb.collection(collection).doc(docId).delete();
      return true;
    }

    if (!idToken) return false;
    try {
      const res = await fetch(this.docUrl(collection, docId), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return res.ok || res.status === 404;
    } catch (err) {
      this.logger.warn(`Firestore REST DELETE error: ${String(err)}`);
      return false;
    }
  }

  async listDocs<T = Record<string, unknown>>(
    collection: string,
    idToken?: string,
  ): Promise<Array<{ id: string; data: T }>> {
    const adminDb = this.getAdminDb();
    if (adminDb) {
      const snap = await adminDb.collection(collection).get();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() as T }));
    }

    if (!idToken) return [];
    try {
      const res = await fetch(this.collectionUrl(collection), {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        this.logger.warn(`Firestore REST LIST ${collection} failed (${res.status})`);
        return [];
      }
      const json = (await res.json()) as {
        documents?: Array<{ name: string; fields?: Record<string, unknown> }>;
      };
      return (json.documents || []).map((doc) => {
        const parts = doc.name.split('/');
        return {
          id: parts[parts.length - 1],
          data: (doc.fields ? this.fromFirestoreFields(doc.fields) : {}) as T,
        };
      });
    } catch (err) {
      this.logger.warn(`Firestore REST LIST error: ${String(err)}`);
      return [];
    }
  }

  // ---- Firestore REST Value Encoding / Decoding ----

  private toFirestoreValue(value: unknown): Record<string, unknown> {
    if (value === null || value === undefined) return { nullValue: null };
    if (typeof value === 'boolean') return { booleanValue: value };
    if (typeof value === 'number') {
      return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
    }
    if (typeof value === 'string') return { stringValue: value };
    if (Array.isArray(value)) {
      return { arrayValue: { values: value.map((v) => this.toFirestoreValue(v)) } };
    }
    if (typeof value === 'object') {
      return { mapValue: { fields: this.toFirestoreFields(value as Record<string, unknown>) } };
    }
    return { stringValue: String(value) };
  }

  private toFirestoreFields(obj: Record<string, unknown>): Record<string, unknown> {
    const fields: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        fields[k] = this.toFirestoreValue(v);
      }
    }
    return fields;
  }

  private fromFirestoreValue(val: Record<string, unknown>): unknown {
    if ('nullValue' in val) return null;
    if ('booleanValue' in val) return Boolean(val.booleanValue);
    if ('integerValue' in val) return Number(val.integerValue);
    if ('doubleValue' in val) return Number(val.doubleValue);
    if ('stringValue' in val) return String(val.stringValue);
    if ('timestampValue' in val) return String(val.timestampValue);
    if ('arrayValue' in val) {
      const arr = val.arrayValue as { values?: Array<Record<string, unknown>> };
      return (arr.values || []).map((v) => this.fromFirestoreValue(v));
    }
    if ('mapValue' in val) {
      const map = val.mapValue as { fields?: Record<string, unknown> };
      return map.fields ? this.fromFirestoreFields(map.fields) : {};
    }
    return null;
  }

  private fromFirestoreFields(fields: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fields)) {
      result[k] = this.fromFirestoreValue(v as Record<string, unknown>);
    }
    return result;
  }
}
