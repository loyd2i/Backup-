import { isIP } from 'node:net';
import { lookup } from 'node:dns/promises';

const BLOCKED_HOSTNAMES = new Set(['localhost', '0.0.0.0', '::1']);

function isPrivateOrReservedIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number);
    // Boucle locale, réseaux privés, et 169.254.0.0/16 (inclut l'endpoint de
    // métadonnées cloud 169.254.169.254 exposé par AWS/GCP/Azure).
    return a === 127 || a === 10 || a === 0
      || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168)
      || (a === 169 && b === 254);
  }
  if (isIP(ip) === 6) {
    const normalized = ip.toLowerCase();
    return normalized === '::1'
      || normalized.startsWith('fc') || normalized.startsWith('fd') // unique local
      || normalized.startsWith('fe80'); // link-local
  }
  return true; // format non reconnu : on refuse par prudence
}

// Vérifie qu'une URL fournie par un utilisateur peut être récupérée sans
// risque PAR LE SERVEUR (ex. génération d'un kit de distribution qui
// télécharge la pochette). À la différence de isSafeHttpUrl (url-safety.ts),
// qui ne protège qu'un visiteur cliquant un lien, ceci empêche en plus le
// serveur lui-même de faire une requête vers une adresse interne (SSRF) :
// réseau privé, boucle locale, ou endpoint de métadonnées cloud. Résiduel
// connu : ne protège pas d'un DNS rebinding (le nom résout vers une IP
// publique ici puis vers une IP privée au moment du fetch réel). Importe des
// modules Node (dns, net) : réservé au code serveur, jamais à un composant
// client.
export async function isSafeFetchUrl(value: string): Promise<boolean> {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  if (BLOCKED_HOSTNAMES.has(hostname.toLowerCase())) return false;

  if (isIP(hostname)) {
    return !isPrivateOrReservedIp(hostname);
  }

  try {
    const { address } = await lookup(hostname);
    return !isPrivateOrReservedIp(address);
  } catch {
    return false;
  }
}
