import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getStripeClient } from '@/lib/stripe';

// POST - Démarre (ou reprend) l'inscription Stripe Connect Express de
// l'utilisateur courant, et renvoie l'URL d'onboarding hébergée par Stripe
// vers laquelle rediriger le navigateur. Sert aussi bien à un studio
// (reversement des réservations) qu'à un vendeur marketplace (reversement
// des ventes) - voir le commentaire sur User.stripeAccountId.
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  let stripe;
  try {
    stripe = getStripeClient();
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Stripe non configuré' },
      { status: 503 }
    );
  }

  try {
    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: { stripeAccountId: true },
    });

    let accountId = record?.stripeAccountId;

    if (!accountId) {
      // Pays du compte Connect : celui du studio possédé par l'utilisateur
      // s'il en a un (détermine aussi le taux de TVA, voir tax-config.ts),
      // sinon France par défaut (vendeur marketplace sans studio).
      const studio = await prisma.studio.findFirst({
        where: { ownerId: user.id },
        select: { country: true },
      });

      const account = await stripe.accounts.create({
        type: 'express',
        country: studio?.country || 'FR',
        email: user.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
      });

      accountId = account.id;
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeAccountId: accountId },
      });
    }

    const origin = request.nextUrl.origin;
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${origin}/?stripe_connect=refresh`,
      return_url: `${origin}/?stripe_connect=return`,
      type: 'account_onboarding',
    });

    return NextResponse.json({ url: accountLink.url });
  } catch (error) {
    console.error('Erreur Stripe Connect onboarding:', error);
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    return NextResponse.json(
      { error: `Impossible de démarrer l'inscription Stripe : ${message}` },
      { status: 502 }
    );
  }
}
