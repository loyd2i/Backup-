import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// GET - État de connexion Stripe Connect de l'utilisateur courant (studio
// ou vendeur marketplace, les deux sont de simples User - voir schema.prisma).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { stripeAccountId: true, stripeConnectOnboarded: true },
  });

  return NextResponse.json({
    connected: !!record?.stripeAccountId,
    onboarded: !!record?.stripeConnectOnboarded,
  });
}
