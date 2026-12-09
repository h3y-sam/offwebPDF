import {
  PagesContext,
  LicenseRecord,
  jsonResponse,
  checkAdminAuth,
  generateCustomerCode,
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

  const body = (await context.request.json().catch(() => ({}))) as {
    count?: number;
    tier?: 'pro' | 'enterprise';
    note?: string;
  };

  const count = Math.min(50, Math.max(1, Math.floor(Number(body.count) || 1)));
  const tier: 'pro' | 'enterprise' = body.tier === 'enterprise' ? 'enterprise' : 'pro';
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 120) : '';
  const createdAt = new Date().toISOString();

  const generated: LicenseRecord[] = [];

  for (let i = 0; i < count; i++) {
    let code = generateCustomerCode(tier);
    // Avoid collision
    while (await kv.get(`license:${code}`)) {
      code = generateCustomerCode(tier);
    }

    const record: LicenseRecord = {
      code,
      tier,
      status: 'unused',
      note: note || undefined,
      createdAt,
    };

    await kv.put(`license:${code}`, JSON.stringify(record));
    generated.push(record);
  }

  return jsonResponse({
    success: true,
    count: generated.length,
    codes: generated,
  });
}
