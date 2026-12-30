import Stripe from 'stripe';

// Client Stripe partagé par toutes les routes qui appellent l'API Stripe
// (Connect, paiements, abonnements, webhooks). N'instancie le client qu'à
// l'usage (pas à l'import) pour que le reste de l'app continue de
// fonctionner tant qu'aucune clé n'est configurée - seules les routes qui
// appellent réellement Stripe échouent, avec un message clair plutôt
// qu'un plantage au démarrage.
let client: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (client) return client;

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      'STRIPE_SECRET_KEY non configurée - voir .env.example pour créer une clé de test Stripe.'
    );
  }

  client = new Stripe(secretKey);
  return client;
}
