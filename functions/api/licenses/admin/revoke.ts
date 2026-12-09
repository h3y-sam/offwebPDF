import {
  PagesContext,
  LicenseRecord,
  jsonResponse,
  checkAdminAuth,
  normalizeActivationCode,
} from '../_shared';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const authError = checkAdminAuth(context.request, context.env);
  if (authError) return authError;

  const kv = context.env.LICENSES_KV;
  if (!kv) {
    return jsonResponse(
      { success: false, message: 'LICENSES_KV binding is not configured.' },
      503
    );
  }

  const body = (await context.request.json().catch(() => ({}))) as { code?: string };
  const cleanCode = normalizeActivationCode(typeof body.code === 'string' ? body.code : '');

  if (!cleanCode) {
    return jsonResponse({ success: false, message: 'Missing code to revoke.' }, 400);
  }

  if (cleanCode.startsWith('OWNER-')) {
    await kv.put(`revoked_owner:${cleanCode}`, new Date().toISOString());
    return jsonResponse({ success: true, message: `Owner ID ${cleanCode} revoked.` });
  }

  const kvKey = `license:${cleanCode}`;
  const raw = await kv.get(kvKey);
  if (!raw) {
    return jsonResponse({ success: false, message: 'Activation code not found.' }, 404);
  }

  const record = JSON.parse(raw) as LicenseRecord;
  const updated: LicenseRecord = {
    ...record,
    status: 'revoked',
    revokedAt: new Date().toISOString(),
  };

  await kv.put(kvKey, JSON.stringify(updated));
  return jsonResponse({ success: true, record: updated });
}
