import { PagesContext, LicenseRecord, jsonResponse, checkAdminAuth } from '../_shared';

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const authError = checkAdminAuth(context.request, context.env);
  if (authError) return authError;

  const kv = context.env.LICENSES_KV;
  if (!kv) {
    return jsonResponse(
      { success: false, message: 'LICENSES_KV binding is not configured.' },
      503
    );
  }

  const keys: string[] = [];
  let cursor: string | undefined;
  do {
    const res = await kv.list({ prefix: 'license:', limit: 1000, cursor });
    for (const k of res.keys) keys.push(k.name);
    cursor = res.list_complete ? undefined : res.cursor;
  } while (cursor);

  const records = await Promise.all(
    keys.map(async (key) => {
      const val = await kv.get(key);
      if (!val) return null;
      try {
        return JSON.parse(val) as LicenseRecord;
      } catch {
        return null;
      }
    })
  );

  const licenses = records
    .filter((r): r is LicenseRecord => r !== null)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return jsonResponse({ success: true, licenses });
}
