import { prisma } from '@/lib/db';
import type { Prisma } from '@prisma/client';

type PrismaClientOrTx = typeof prisma | Prisma.TransactionClient;

// Génère le prochain numéro de facture, séquentiel et sans rupture au sein
// d'une année civile (ex: "2026-000123") - une exigence légale pour toute
// facture émise en France, indépendante de la réforme de la facturation
// électronique. L'incrémentation via `increment` est une opération atomique
// côté base : deux appels concurrents ne peuvent pas obtenir le même numéro.
//
// Accepte un client de transaction (tx) : appelé depuis l'intérieur d'une
// transaction (ex. appointment-lifecycle.ts), il doit participer à la même
// transaction plutôt que d'ouvrir sa propre écriture, sous peine
// d'interbloquer SQLite (un seul writer à la fois) avec la transaction
// englobante.
export async function nextInvoiceNumber(
  date: Date = new Date(),
  client: PrismaClientOrTx = prisma
): Promise<string> {
  const year = date.getFullYear();

  const counter = await client.invoiceCounter.upsert({
    where: { year },
    create: { year, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });

  return `${year}-${String(counter.lastNumber).padStart(6, '0')}`;
}
