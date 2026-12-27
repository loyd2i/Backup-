import { db } from './db';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;

// Nouveau format : bcrypt (sel aléatoire par mot de passe + facteur de
// coût), bien plus résistant au brute force hors ligne qu'un simple
// SHA-256 avec un sel fixe partagé par toute l'application (ancien format,
// voir hashPasswordLegacy ci-dessous - encore vérifié pour les comptes pas
// encore reconnectés depuis cette mise à jour, jamais utilisé pour créer un
// nouveau hash).
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

async function hashPasswordLegacy(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'studiolib_salt_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function isLegacyPasswordHash(hash: string): boolean {
  return !hash.startsWith('$2a$') && !hash.startsWith('$2b$') && !hash.startsWith('$2y$');
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  if (isLegacyPasswordHash(hashedPassword)) {
    const legacyHash = await hashPasswordLegacy(password);
    return legacyHash === hashedPassword;
  }
  return bcrypt.compare(password, hashedPassword);
}

// À appeler juste après une connexion réussie (voir /api/auth/login) : si le
// mot de passe de l'utilisateur est encore dans l'ancien format, on ne peut
// le migrer vers bcrypt qu'à cet instant précis, pendant qu'on a le mot de
// passe en clair sous la main - impossible de rehacher après coup sans lui.
// Permet de faire disparaître l'ancien format progressivement, sans forcer
// une réinitialisation de masse.
export function needsPasswordRehash(hashedPassword: string): boolean {
  return isLegacyPasswordHash(hashedPassword);
}

// Session management
export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomUUID();
  return token;
}

// Signature du cookie de session : sans elle, le cookie n'est que l'ID brut
// de l'utilisateur et n'importe qui peut le remplacer par celui d'un autre
// pour se connecter à sa place, sans mot de passe.
const DEV_FALLBACK_SESSION_SECRET = 'studiolib-dev-only-insecure-secret';

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET doit être défini en production');
  }
  return DEV_FALLBACK_SESSION_SECRET;
}

export function signUserSession(userId: string): string {
  const signature = createHmac('sha256', getSessionSecret()).update(userId).digest('hex');
  return `${userId}.${signature}`;
}

function verifyUserSession(cookieValue: string): string | null {
  const separatorIndex = cookieValue.lastIndexOf('.');
  if (separatorIndex === -1) return null;

  const userId = cookieValue.slice(0, separatorIndex);
  const signature = cookieValue.slice(separatorIndex + 1);
  const expected = createHmac('sha256', getSessionSecret()).update(userId).digest('hex');

  const signatureBuffer = Buffer.from(signature, 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  if (signatureBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  return userId;
}

export async function getCurrentUser(): Promise<{
  id: string; email: string; name: string; role: string; phone?: string | null; avatar?: string | null;
  bio?: string | null; city?: string | null; genre?: string | null;
  instagram?: string | null; spotify?: string | null; soundcloud?: string | null; youtube?: string | null; website?: string | null;
  backgroundUrl?: string | null; onboardingSeenAt?: Date | null;
} | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('user_id')?.value;

    if (!sessionCookie) return null;

    const userId = verifyUserSession(sessionCookie);
    if (!userId) return null;

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, name: true, role: true, phone: true, avatar: true,
        bio: true, city: true, genre: true,
        instagram: true, spotify: true, soundcloud: true, youtube: true, website: true,
        backgroundUrl: true, onboardingSeenAt: true,
      }
    });

    return user;
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<{ id: string; email: string; name: string; role: string }> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Non autorisé');
  }
  return user;
}
