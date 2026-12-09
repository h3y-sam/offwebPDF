import {
  PagesContext,
  LicenseRecord,
  jsonResponse,
  normalizeActivationCode,
  verifyOwnerToken,
} from './_shared';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    const body = (await context.request.json().catch(() => ({}))) as {
      code?: string;
      deviceId?: string;
      source?: string;
      ownerToken?: string;
    };

    const kv = context.env.LICENSES_KV;

    if (body.source === 'owner' && body.ownerToken) {
      const verified = await verifyOwnerToken(body.ownerToken);
      if (!verified.valid) {
        return jsonResponse({ valid: false, reason: 'invalid_signature' }, 200);
      }
      if (kv && verified.id) {
        const revoked = await kv.get(`revoked_owner:${verified.id}`);
        if (revoked) {
          return jsonResponse({ valid: false, reason: 'revoked' }, 200);
        }
      }
      return jsonResponse({ valid: true, tier: verified.tier, status: 'active' }, 200);
    }

    if (!kv) {
      // KV unavailable: let client keep grace until configured
      return jsonResponse({ valid: true, skipped: true }, 200);
    }

    const cleanCode = normalizeActivationCode(typeof body.code === 'string' ? body.code : '');
    const deviceId = typeof body.deviceId === 'string' ? body.deviceId.trim() : '';

    if (!cleanCode) {
      return jsonResponse({ valid: false, reason: 'missing_code' }, 200);
    }

    const rawRecord = await kv.get(`license:${cleanCode}`);
    if (!rawRecord) {
      return jsonResponse({ valid: false, reason: 'not_found' }, 200);
    }

    const record = JSON.parse(rawRecord) as LicenseRecord;
    if (record.status === 'revoked') {
      return jsonResponse({ valid: false, reason: 'revoked' }, 200);
    }
    if (record.status !== 'active' || (record.deviceId && record.deviceId !== deviceId)) {
      return jsonResponse({ valid: false, reason: 'device_mismatch' }, 200);
    }

    return jsonResponse({ valid: true, tier: record.tier, status: record.status }, 200);
  } catch {
    return jsonResponse({ valid: true, skipped: true }, 200);
  }
}
