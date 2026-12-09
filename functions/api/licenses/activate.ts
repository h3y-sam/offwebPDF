import {
  PagesContext,
  LicenseRecord,
  jsonResponse,
  normalizeActivationCode,
  verifyOwnerToken,
  createSessionSignature,
} from './_shared';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    const body = (await context.request.json().catch(() => ({}))) as {
      code?: string;
      deviceId?: string;
    };

    const rawCode = typeof body.code === 'string' ? body.code : '';
    const deviceId = typeof body.deviceId === 'string' ? body.deviceId.trim() : '';
    const cleanCode = normalizeActivationCode(rawCode);

    if (!cleanCode) {
      return jsonResponse({ success: false, message: 'Please enter an activation code.' }, 400);
    }

    // Path 1: Owner / Laptop ECDSA-signed license key (works online or offline)
    if (cleanCode.startsWith('OWP1.')) {
      const verified = await verifyOwnerToken(cleanCode);
      if (!verified.valid || !verified.tier) {
        return jsonResponse({ success: false, message: 'Invalid owner activation token.' }, 403);
      }

      if (context.env.LICENSES_KV && verified.id) {
        const revoked = await context.env.LICENSES_KV.get(`revoked_owner:${verified.id}`);
        if (revoked) {
          return jsonResponse(
            { success: false, message: 'This owner license has been revoked.' },
            403
          );
        }
      }

      const activatedAt = new Date().toISOString();
      return jsonResponse({
        success: true,
        message: `${verified.tier.toUpperCase()} Owner Access activated!`,
        license: {
          tier: verified.tier,
          couponCode: verified.id,
          activatedAt,
          expiresAt: 'lifetime',
          source: 'owner',
          deviceId: deviceId || undefined,
          ownerToken: cleanCode,
        },
      });
    }

    // Path 2: Single-use online customer activation key stored in Cloudflare KV
    const kv = context.env.LICENSES_KV;
    if (!kv) {
      return jsonResponse(
        {
          success: false,
          message:
            'License database (LICENSES_KV) is not configured yet. Bind LICENSES_KV in Cloudflare Pages settings.',
        },
        503
      );
    }

    if (!deviceId || deviceId.length < 8) {
      return jsonResponse(
        { success: false, message: 'Missing valid device identifier for activation.' },
        400
      );
    }

    const kvKey = `license:${cleanCode}`;
    const rawRecord = await kv.get(kvKey);
    if (!rawRecord) {
      return jsonResponse(
        {
          success: false,
          message: 'Invalid activation code. Please check for typos and try again.',
        },
        404
      );
    }

    const record = JSON.parse(rawRecord) as LicenseRecord;

    if (record.status === 'revoked') {
      return jsonResponse(
        { success: false, message: 'This activation code has been revoked.' },
        403
      );
    }

    if (record.status === 'active' && record.deviceId && record.deviceId !== deviceId) {
      return jsonResponse(
        {
          success: false,
          message:
            'This activation code is single-use and has already been redeemed on another device.',
        },
        409
      );
    }

    const activatedAt = record.activatedAt || new Date().toISOString();
    const updatedRecord: LicenseRecord = {
      ...record,
      status: 'active',
      deviceId,
      activatedAt,
    };

    await kv.put(kvKey, JSON.stringify(updatedRecord));

    const signingSecret =
      context.env.LICENSE_SIGNING_SECRET?.trim() || 'OFFWEBPDF_KV_RECEIPT_FALLBACK';
    const receipt = await createSessionSignature(
      signingSecret,
      `${updatedRecord.tier}:${updatedRecord.code}:${deviceId}:${activatedAt}`
    );

    return jsonResponse({
      success: true,
      message: `${updatedRecord.tier === 'enterprise' ? 'Enterprise' : 'Pro'} Account activated on this device!`,
      license: {
        tier: updatedRecord.tier,
        couponCode: updatedRecord.code,
        activatedAt,
        expiresAt: 'lifetime',
        source: 'online',
        deviceId,
        signature: receipt,
      },
    });
  } catch (err) {
    console.error('License activation error:', err);
    return jsonResponse({ success: false, message: 'Failed to validate activation code.' }, 500);
  }
}
