export interface KVListResult {
  keys: { name: string }[];
  list_complete: boolean;
  cursor?: string;
}

export interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: { prefix?: string; limit?: number; cursor?: string }): Promise<KVListResult>;
}

export interface PagesEnv {
  LICENSES_KV?: KVNamespaceLike;
  ADMIN_SECRET?: string;
  LICENSE_SIGNING_SECRET?: string;
}

export interface PagesContext {
  request: Request;
  env: PagesEnv;
}

export interface LicenseRecord {
  code: string;
  tier: 'pro' | 'enterprise';
  status: 'unused' | 'active' | 'revoked';
  note?: string;
  createdAt: string;
  activatedAt?: string;
  deviceId?: string;
  revokedAt?: string;
}

export const OWNER_PUBLIC_JWK: JsonWebKey = {
  key_ops: ['verify'],
  ext: true,
  kty: 'EC',
  x: 'vTGdZXHzOAgIOAJNd2Mb9qeq6J-qZKZcTZISKem92y0',
  y: 'X92XdVg1qJ85AhZDj2mfqQUXvj5OAfcfYqYiz2Q2va0',
  crv: 'P-256',
};

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export function normalizeActivationCode(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('OWP1.')) return trimmed;
  return trimmed.toUpperCase();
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

export async function verifyOwnerToken(token: string): Promise<{
  valid: boolean;
  tier?: 'pro' | 'enterprise';
  id?: string;
  label?: string;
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
    const payload = JSON.parse(payloadJson) as { t?: string; id?: string; lbl?: string };
    const tier = payload.t === 'enterprise' ? 'enterprise' : 'pro';
    return {
      valid: true,
      tier,
      id: payload.id || 'OWNER',
      label: payload.lbl || 'Owner License',
    };
  } catch {
    return { valid: false };
  }
}

export async function createSessionSignature(
  secret: string,
  payload: string
): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function checkAdminAuth(request: Request, env: PagesEnv): Response | null {
  const configured = env.ADMIN_SECRET?.trim();
  if (!configured) {
    return jsonResponse(
      { success: false, message: 'ADMIN_SECRET is not configured on the server.' },
      503
    );
  }
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !constantTimeEqual(token, configured)) {
    return jsonResponse({ success: false, message: 'Unauthorized admin secret.' }, 401);
  }
  return null;
}

export function generateCustomerCode(tier: 'pro' | 'enterprise'): string {
  const prefix = tier === 'enterprise' ? 'OWP-ENT' : 'OWP-PRO';
  const rand = crypto.getRandomValues(new Uint8Array(12));
  const groups: string[] = [];
  for (let g = 0; g < 3; g++) {
    let seg = '';
    for (let i = 0; i < 4; i++) {
      seg += CODE_ALPHABET[rand[g * 4 + i] % CODE_ALPHABET.length];
    }
    groups.push(seg);
  }
  return `${prefix}-${groups.join('-')}`;
}
