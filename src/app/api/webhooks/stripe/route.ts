import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/db';

// POST - Point d'entrée unique pour tous les événements Stripe (Connect,
// paiements, abonnements). La vérification de signature est la seule
// chose qui protège cette route d'un appelant qui ne serait pas vraiment
// Stripe : d'où la lecture du corps brut (request.text(), pas .json()),
// la signature ne se vérifie que sur les octets exacts envoyés.
export async function POST(request: NextRequest) {
  const signature = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'Signature ou secret webhook manquant' }, { status: 400 });
  }

  const rawBody = await request.text();

  // Stripe.webhooks est statique : vérifier une signature de webhook ne
  // dépend que du secret de signature (whsec_...), pas de la clé API
  // secrète - les deux sont indépendants, pas besoin d'un client Stripe
  // instancié (donc d'une STRIPE_SECRET_KEY configurée) pour ça.
  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error('Signature webhook Stripe invalide:', error);
    return NextResponse.json({ error: 'Signature invalide' }, { status: 400 });
  }

  switch (event.type) {
    case 'account.updated': {
      const account = event.data.object as Stripe.Account;
      if (account.charges_enabled) {
        await prisma.user.updateMany({
          where: { stripeAccountId: account.id },
          data: { stripeConnectOnboarded: true },
        });
      }
      break;
    }

    // TODO (chantier réservation, une fois les clés de test branchées) :
    // capture/annulation de la pré-autorisation via payment_intent.*.
    case 'payment_intent.succeeded':
    case 'payment_intent.payment_failed':
    case 'payment_intent.canceled':
      break;

    // TODO (chantier marketplace) : créditer le vendeur à la confirmation
    // de la session Checkout d'achat d'un article.
    case 'checkout.session.completed':
      break;

    // TODO (chantier abonnements studio + Onelib) : activer/mettre à jour
    // StudioSubscription / OnelibSubscription selon l'abonnement Stripe.
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      break;

    default:
      break;
  }

  return NextResponse.json({ received: true });
}
