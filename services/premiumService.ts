import { LicenseInfo, PremiumTier } from '../types';

const CLIENT_GUARD_SALT = 'OFFWEBPDF_DEVICE_VAULT_v2_2026';
const LICENSE_STORAGE_KEY = 'pdfxpert_license_vault';
const ATTEMPTS_STORAGE_KEY = 'pdfxpert_coupon_rate_limit';
const DEVICE_ID_STORAGE_KEY = 'offwebpdf_device_id';

// ECDSA P-256 public key only (verification only — cannot generate or sign keys)
const OWNER_PUBLIC_JWK: JsonWebKey = {
  key_ops: ['verify'],
  ext: true,
  kty: 'EC',
  x: 'vTGdZXHzOAgIOAJNd2Mb9qeq6J-qZKZcTZISKem92y0',
  y: 'X92XdVg1qJ85AhZDj2mfqQUXvj5OAfcfYqYiz2Q2va0',
  crv: 'P-256',
};

async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function base64UrlToUint8Array(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function normalizeCodeInput(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('OWP1.')) return trimmed;
  return trimmed.toUpperCase();
}

export class PremiumService {
  public static getDeviceId(): string {
    try {
      let existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
      if (existing && existing.length >= 8) return existing;

      existing =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(DEVICE_ID_STORAGE_KEY, existing);
      return existing;
    } catch {
      return 'ephemeral-device';
    }
  }

  private static checkRateLimit(): { allowed: boolean; waitSeconds?: number } {
    try {
      const raw = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
      if (!raw) return { allowed: true };
      const data = JSON.parse(raw);
      const now = Date.now();
      const recentAttempts = (data.attempts || []).filter((t: number) => now - t < 60000);
      if (recentAttempts.length >= 8) {
        const oldest = recentAttempts[0];
        const waitSeconds = Math.ceil((60000 - (now - oldest)) / 1000);
        return { allowed: false, waitSeconds: Math.max(1, waitSeconds) };
      }
      return { allowed: true };
    } catch {
      return { allowed: true };
    }
  }

  private static recordAttempt(): void {
    try {
      const raw = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
      const now = Date.now();
      const data = raw ? JSON.parse(raw) : { attempts: [] };
      data.attempts = (data.attempts || []).filter((t: number) => now - t < 60000);
      data.attempts.push(now);
      localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }

  private static async computeLocalGuardHash(
    tier: PremiumTier,
    code: string,
    activatedAt: string,
    deviceId: string,
    source: string
  ): Promise<string> {
    return await sha256(`${tier}:${code}:${activatedAt}:${deviceId}:${source}:${CLIENT_GUARD_SALT}`);
  }

  private static async verifyOwnerTokenClient(token: string): Promise<{
    valid: boolean;
    tier?: 'pro' | 'enterprise';
    id?: string;
  }> {
    try {
      const parts = token.trim().split('.');
      if (parts.length !== 3 || parts[0] !== 'OWP1') return { valid: false };

      const [, payloadB64, sigB64] = parts;
      const publicKey = await crypto.subtle.importKey(
        'jwk',
        OWNER_PUBLIC_JWK,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify']
      );

      const sigBytes = base64UrlToUint8Array(sigB64);
      const dataBytes = new TextEncoder().encode(payloadB64);
      const ok = await crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        publicKey,
        sigBytes.buffer as ArrayBuffer,
        dataBytes
      );
      if (!ok) return { valid: false };

      const payloadJson = new TextDecoder().decode(base64UrlToUint8Array(payloadB64));
      const payload = JSON.parse(payloadJson) as { t?: string; id?: string };
      return {
        valid: true,
        tier: payload.t === 'enterprise' ? 'enterprise' : 'pro',
        id: payload.id || 'OWNER',
      };
    } catch {
      return { valid: false };
    }
  }

  private static async saveLicenseToVault(license: LicenseInfo): Promise<LicenseInfo> {
    const deviceId = license.deviceId || this.getDeviceId();
    const source = license.source || 'online';
    const localGuardHash = await this.computeLocalGuardHash(
      license.tier,
      license.couponCode || '',
      license.activatedAt || '',
      deviceId,
      source
    );

    const stored: LicenseInfo = {
      ...license,
      deviceId,
      source,
      localGuardHash,
    };

    try {
      localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(stored));
    } catch (err) {
      console.error('Failed to save license to storage', err);
    }
    return stored;
  }

  /**
   * Activates either an ECDSA-signed Owner token (OWP1....) or a single-use
   * customer activation code (OWP-PRO-... / OWP-ENT-...) via Cloudflare Pages Function + KV.
   */
  public static async activateCode(inputCode: string): Promise<{
    success: boolean;
    message: string;
    license?: LicenseInfo;
  }> {
    const cleanCode = normalizeCodeInput(inputCode);
    if (!cleanCode) {
      return { success: false, message: 'Please enter a valid activation code.' };
    }

    const rateCheck = this.checkRateLimit();
    if (!rateCheck.allowed) {
      return {
        success: false,
        message: `Too many attempts. Please wait ${rateCheck.waitSeconds}s before trying again.`,
      };
    }
    this.recordAttempt();

    const deviceId = this.getDeviceId();

    // Owner/Laptop ECDSA token path (verifies locally even offline; also checks revocation online if reachable)
    if (cleanCode.startsWith('OWP1.')) {
      const verified = await this.verifyOwnerTokenClient(cleanCode);
      if (!verified.valid || !verified.tier) {
        return { success: false, message: 'Invalid owner activation key signature.' };
      }

      try {
        const res = await fetch('/api/licenses/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: cleanCode, deviceId }),
        });
        if (res.status === 403) {
          const data = (await res.json().catch(() => ({}))) as { message?: string };
          return { success: false, message: data.message || 'Owner activation key is revoked.' };
        }
      } catch {
        // Offline or static preview: local ECDSA verification succeeded
      }

      const stored = await this.saveLicenseToVault({
        tier: verified.tier,
        couponCode: verified.id,
        activatedAt: new Date().toISOString(),
        expiresAt: 'lifetime',
        source: 'owner',
        deviceId,
        ownerToken: cleanCode,
      });

      return {
        success: true,
        message: `${verified.tier.toUpperCase()} Owner Access activated on this device!`,
        license: stored,
      };
    }

    // Standard single-use customer code path -> online KV verification
    try {
      const response = await fetch('/api/licenses/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode, deviceId }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        license?: LicenseInfo;
      };

      if (!response.ok || !data.success || !data.license) {
        return {
          success: false,
          message:
            data.message ||
            'Activation failed. Please verify your code or check your internet connection.',
        };
      }

      const stored = await this.saveLicenseToVault({
        ...data.license,
        source: 'online',
        deviceId,
      });

      return {
        success: true,
        message: data.message || 'Pro Account activated successfully!',
        license: stored,
      };
    } catch {
      return {
        success: false,
        message:
          'Unable to reach the activation server. Single-use customer codes require an internet connection to activate.',
      };
    }
  }

  /**
   * Loads stored license, validates local tamper hash + ECDSA token (if owner),
   * and optionally re-checks online revocation/device status without breaking offline use.
   */
  public static async getStoredLicense(): Promise<LicenseInfo | null> {
    try {
      const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
      if (!raw) return null;

      const license = JSON.parse(raw) as LicenseInfo;
      if (!license.tier || !license.activatedAt || !license.localGuardHash) {
        localStorage.removeItem(LICENSE_STORAGE_KEY);
        return null;
      }

      const deviceId = this.getDeviceId();
      const source = license.source || 'online';
      const expectedGuard = await this.computeLocalGuardHash(
        license.tier,
        license.couponCode || '',
        license.activatedAt,
        license.deviceId || deviceId,
        source
      );

      if (license.localGuardHash !== expectedGuard || license.deviceId !== deviceId) {
        localStorage.removeItem(LICENSE_STORAGE_KEY);
        return null;
      }

      if (source === 'owner') {
        if (!license.ownerToken) {
          localStorage.removeItem(LICENSE_STORAGE_KEY);
          return null;
        }
        const verified = await this.verifyOwnerTokenClient(license.ownerToken);
        if (!verified.valid) {
          localStorage.removeItem(LICENSE_STORAGE_KEY);
          return null;
        }
      }

      return license;
    } catch {
      return null;
    }
  }

  public static async verifyOnlineStatus(license: LicenseInfo): Promise<{
    valid: boolean;
    reason?: string;
  }> {
    try {
      const res = await fetch('/api/licenses/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: license.couponCode,
          deviceId: this.getDeviceId(),
          source: license.source || 'online',
          ownerToken: license.ownerToken,
        }),
      });
      if (!res.ok) return { valid: true };
      const data = (await res.json()) as { valid: boolean; reason?: string; skipped?: boolean };
      if (data.skipped) return { valid: true };
      if (!data.valid) {
        localStorage.removeItem(LICENSE_STORAGE_KEY);
      }
      return data;
    } catch {
      // Offline grace period when user works without internet
      return { valid: true };
    }
  }

  public static resetLicense(): void {
    localStorage.removeItem(LICENSE_STORAGE_KEY);
  }
}
