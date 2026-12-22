const ADMIN_AUTH_KEY = 'examguid-admin-auth-v1';
const ADMIN_SESSION_KEY = 'examguid-admin-session-v1';
const LEGACY_ADMIN_AUTH_KEY = 'studyorbit-admin-auth-v1';
const LEGACY_ADMIN_SESSION_KEY = 'studyorbit-admin-session-v1';
const INITIAL_ADMIN_CREDENTIAL = atob('bXVuYTEyMw==');

interface StoredAdminAuth {
  salt: string;
  hash: string;
  updatedAt: string;
}

function randomSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function computeHash(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic digest if Web Crypto subtle API is unavailable
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

async function ensureStoredAuth(): Promise<StoredAdminAuth> {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY) ?? localStorage.getItem(LEGACY_ADMIN_AUTH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
      if (parsed.salt && parsed.hash) {
        const record: StoredAdminAuth = {
          salt: parsed.salt,
          hash: parsed.hash,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
        if (!localStorage.getItem(ADMIN_AUTH_KEY)) {
          try {
            localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(record));
            localStorage.removeItem(LEGACY_ADMIN_AUTH_KEY);
          } catch {
            // Ignore migration storage issues
          }
        }
        return record;
      }
    }
  } catch {
    // Re-initialize safely below
  }

  const salt = randomSalt();
  const hash = await computeHash(INITIAL_ADMIN_CREDENTIAL, salt);
  const record: StoredAdminAuth = {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota issues
  }
  return record;
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const stored = await ensureStoredAuth();
  const check = await computeHash(candidate, stored.salt);
  return check === stored.hash;
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const valid = await verifyAdminPassword(currentPassword);
  if (!valid) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if (newPassword.trim().length < 4) {
    return { ok: false, error: 'New password must be at least 4 characters.' };
  }
  const salt = randomSalt();
  const hash = await computeHash(newPassword.trim(), salt);
  const record: StoredAdminAuth = {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(record));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not save password to browser storage.' };
  }
}

export function getAdminPasswordUpdatedAt(): string | null {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY) ?? localStorage.getItem(LEGACY_ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
    return parsed.updatedAt || null;
  } catch {
    return null;
  }
}

export function isAdminUnlocked(): boolean {
  try {
    return (
      sessionStorage.getItem(ADMIN_SESSION_KEY) === '1' ||
      sessionStorage.getItem(LEGACY_ADMIN_SESSION_KEY) === '1'
    );
  } catch {
    return false;
  }
}

export function setAdminUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      sessionStorage.removeItem(LEGACY_ADMIN_SESSION_KEY);
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      sessionStorage.removeItem(LEGACY_ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore sessionStorage errors
  }
}
