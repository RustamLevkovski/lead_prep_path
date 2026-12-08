import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';

interface WhitelistFile {
  emails: string[];
  updatedAt: string;
}

@Injectable()
export class WhitelistService {
  private readonly logger = new Logger(WhitelistService.name);
  private readonly storePath = path.resolve(process.cwd(), 'data', 'whitelist.json');
  private readonly envAllowed: Set<string>;
  private readonly adminEmails: Set<string>;
  private dynamicAllowed: Set<string>;

  constructor() {
    this.envAllowed = new Set(
      (process.env.ALLOWED_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    );
    this.adminEmails = new Set(
      (process.env.ADMIN_EMAILS || process.env.ALLOWED_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    );
    this.dynamicAllowed = this.loadPersistedEmails();
    this.logger.log(`Whitelist loaded (${this.getAllAllowed().length} allowed email(s)).`);
  }

  private loadPersistedEmails(): Set<string> {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf8');
        const parsed = JSON.parse(raw) as WhitelistFile;
        return new Set((parsed.emails || []).map((e) => e.trim().toLowerCase()).filter(Boolean));
      }
    } catch (err) {
      this.logger.warn(`Could not read whitelist store: ${String(err)}`);
    }
    return new Set<string>();
  }

  private persist(): void {
    fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
    const payload: WhitelistFile = {
      emails: Array.from(this.dynamicAllowed).sort(),
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(this.storePath, JSON.stringify(payload, null, 2), 'utf8');
  }

  isAllowed(email: string): boolean {
    const normalized = email.trim().toLowerCase();
    return this.envAllowed.has(normalized) || this.dynamicAllowed.has(normalized);
  }

  isAdmin(email: string): boolean {
    return this.adminEmails.has(email.trim().toLowerCase());
  }

  getAllAllowed(): Array<{ email: string; source: 'env' | 'dynamic'; isAdmin: boolean }> {
    const merged = new Set([...this.envAllowed, ...this.dynamicAllowed]);
    return Array.from(merged)
      .sort()
      .map((email) => ({
        email,
        source: this.envAllowed.has(email) ? 'env' : 'dynamic',
        isAdmin: this.adminEmails.has(email),
      }));
  }

  addEmail(email: string): Array<{ email: string; source: 'env' | 'dynamic'; isAdmin: boolean }> {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      throw new BadRequestException('Please provide a valid email address.');
    }
    if (!this.envAllowed.has(normalized)) {
      this.dynamicAllowed.add(normalized);
      this.persist();
    }
    return this.getAllAllowed();
  }

  removeEmail(email: string): Array<{ email: string; source: 'env' | 'dynamic'; isAdmin: boolean }> {
    const normalized = email.trim().toLowerCase();
    if (this.envAllowed.has(normalized)) {
      throw new BadRequestException(
        'This email is pinned in ALLOWED_EMAILS (.env). Update the server environment to remove it.',
      );
    }
    this.dynamicAllowed.delete(normalized);
    this.persist();
    return this.getAllAllowed();
  }
}
