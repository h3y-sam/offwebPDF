import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';

const crypto = webcrypto;
const rootDir = process.cwd();
const secretsDir = path.join(rootDir, '.secrets');
const privateKeyPath = path.join(secretsDir, 'owner-signing-key.jwk');
const publicKeyPath = path.join(secretsDir, 'owner-public-key.jwk');
const adminSecretPath = path.join(secretsDir, 'admin-secret.txt');

function base64UrlEncode(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

async function ensureKeys() {
  fs.mkdirSync(secretsDir, { recursive: true });

  if (!fs.existsSync(adminSecretPath)) {
    const raw = crypto.getRandomValues(new Uint8Array(24));
    const secret = `OWP_ADMIN_${base64UrlEncode(raw)}`;
    fs.writeFileSync(adminSecretPath, secret, 'utf8');
  }

  if (fs.existsSync(privateKeyPath) && fs.existsSync(publicKeyPath)) {
    return {
      privateJwk: JSON.parse(fs.readFileSync(privateKeyPath, 'utf8')),
      publicJwk: JSON.parse(fs.readFileSync(publicKeyPath, 'utf8')),
      adminSecret: fs.readFileSync(adminSecretPath, 'utf8').trim(),
    };
  }

  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );

  const privateJwk = await crypto.subtle.exportKey('jwk', keyPair.privateKey);
  const publicJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);

  fs.writeFileSync(privateKeyPath, JSON.stringify(privateJwk, null, 2), 'utf8');
  fs.writeFileSync(publicKeyPath, JSON.stringify(publicJwk, null, 2), 'utf8');

  return {
    privateJwk,
    publicJwk,
    adminSecret: fs.readFileSync(adminSecretPath, 'utf8').trim(),
  };
}

async function signOwnerToken({ tier = 'enterprise', label = 'Owner Laptop Access' } = {}) {
  const { privateJwk } = await ensureKeys();
  const privateKey = await crypto.subtle.importKey(
    'jwk',
    privateJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const idBytes = crypto.getRandomValues(new Uint8Array(6));
  const payloadObj = {
    t: tier === 'enterprise' ? 'enterprise' : 'pro',
    id: `OWNER-${base64UrlEncode(idBytes).toUpperCase()}`,
    lbl: label,
    iat: new Date().toISOString().slice(0, 10),
  };

  const payloadB64 = base64UrlEncode(Buffer.from(JSON.stringify(payloadObj), 'utf8'));
  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    new TextEncoder().encode(payloadB64)
  );
  const sigB64 = base64UrlEncode(sigBuf);

  return `OWP1.${payloadB64}.${sigB64}`;
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || 'init';

  if (cmd === 'init') {
    const { publicJwk, adminSecret } = await ensureKeys();
    const ownerCode = await signOwnerToken({ tier: 'enterprise', label: 'Owner Laptop (Free+Paid)' });
    console.log('=== PUBLIC_JWK ===');
    console.log(JSON.stringify(publicJwk));
    console.log('=== ADMIN_SECRET ===');
    console.log(adminSecret);
    console.log('=== OWNER_LAPTOP_CODE ===');
    console.log(ownerCode);
    return;
  }

  if (cmd === 'sign-owner') {
    const tierArg = args.find((a) => a.startsWith('--tier='));
    const labelArg = args.find((a) => a.startsWith('--label='));
    const tier = tierArg ? tierArg.split('=')[1] : 'enterprise';
    const label = labelArg ? labelArg.split('=')[1] : 'Owner Laptop Access';
    const token = await signOwnerToken({ tier, label });
    console.log(token);
    return;
  }

  console.error('Usage: node scripts/license-cli.mjs [init | sign-owner --tier=enterprise --label="Owner"]');
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
