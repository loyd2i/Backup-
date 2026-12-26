// Limiteur de débit en mémoire, par clé (ex. IP, ou IP+email) et fenêtre
// glissante simplifiée (fenêtre fixe). Suffisant pour un unique processus
// Node auto-hébergé (même approche que le scheduler en arrière-plan,
// voir scheduler.ts) : ne survit pas à un redémarrage et n'est pas partagé
// entre plusieurs instances. À remplacer par un store partagé (Redis) si
// l'app passe un jour en multi-instance.
type Entry = { count: number; resetAt: number };

const buckets = new Map<string, Entry>();

// Purge occasionnelle des entrées expirées pour éviter une croissance
// mémoire illimitée si beaucoup de clés distinctes (IPs) sont vues une
// seule fois chacune.
function sweepExpired(now: number) {
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (Math.random() < 0.01) sweepExpired(now);

  const entry = buckets.get(key);
  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

// IP du client : derrière un reverse proxy (Cloudflare en prod, voir
// BUSINESS-PLAN.md), x-forwarded-for porte l'IP réelle. En connexion
// directe (dev), on retombe sur une clé générique plutôt que de planter.
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}
