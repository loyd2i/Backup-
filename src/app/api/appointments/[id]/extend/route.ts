import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ARTIST_COMMISSION_RATE } from '@/lib/tax-config';
import { notifyAppointmentEvent } from '@/lib/notifications';

// PATCH - Prolonge une session confirmée (côté studio uniquement), si le
// planning le permet. Pas de pack d'heures prépayées : un pack est réglé
// pour un volume fixe, le prolonger nécessiterait un nouveau paiement -
// fonctionnalité distincte, non gérée ici.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const { id } = await params;
    const { addedHours } = await request.json();
    const added = Number(addedHours);
    if (!Number.isInteger(added) || added < 1 || added > 8) {
      return NextResponse.json({ error: 'Nombre d\'heures à ajouter invalide' }, { status: 400 });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { studio: true },
    });
    if (!appointment) return NextResponse.json({ error: 'Rendez-vous non trouvé' }, { status: 404 });

    if (appointment.studio.ownerId !== user.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    }
    if (appointment.status !== 'confirmed') {
      return NextResponse.json({ error: 'Seules les sessions confirmées peuvent être prolongées' }, { status: 400 });
    }
    if (appointment.hoursPackId) {
      return NextResponse.json({ error: 'Impossible de prolonger une session réglée avec un pack d\'heures prépayées' }, { status: 400 });
    }

    const [endHour, endMinute] = appointment.endTime.split(':').map(Number);
    const newEndHour = endHour + added;
    if (newEndHour > 23) {
      return NextResponse.json({ error: 'La session prolongée dépasserait minuit' }, { status: 400 });
    }
    const newEndTime = `${String(newEndHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;

    // Même logique de détection de conflit qu'à la création d'une réservation
    // (voir POST /api/appointments) : un autre rendez-vous pending/confirmed
    // qui chevauche la fenêtre prolongée bloque l'extension.
    const conflict = await prisma.appointment.findFirst({
      where: {
        id: { not: appointment.id },
        studioId: appointment.studioId,
        date: appointment.date,
        status: { in: ['pending', 'confirmed'] },
        startTime: { lt: newEndTime },
        endTime: { gt: appointment.endTime },
      },
    });
    if (conflict) {
      return NextResponse.json(
        { error: 'Le planning ne permet pas de prolonger : un autre rendez-vous est prévu juste après.' },
        { status: 409 }
      );
    }

    const hourlyRate = appointment.type === 'e_studio'
      ? (appointment.studio.eStudioPricePerHour ?? appointment.studio.pricePerHour)
      : appointment.studio.pricePerHour;
    const addedCost = hourlyRate * added;
    const newDuration = appointment.duration + added;
    const newTotalPrice = (appointment.totalPrice ?? 0) + addedCost;
    const newArtistCommissionAmount = Math.round(newTotalPrice * ARTIST_COMMISSION_RATE * 100) / 100;

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.appointment.update({
        where: { id: appointment.id },
        data: {
          duration: newDuration,
          endTime: newEndTime,
          totalPrice: newTotalPrice,
          artistCommissionAmount: newArtistCommissionAmount,
        },
      });

      const preAuth = await tx.preAuthorization.findUnique({ where: { appointmentId: appointment.id } });
      if (preAuth && preAuth.status === 'held') {
        await tx.preAuthorization.update({
          where: { id: preAuth.id },
          data: { amount: newTotalPrice + newArtistCommissionAmount },
        });
      }

      return result;
    });

    await notifyAppointmentEvent('session_extended', appointment.id);

    return NextResponse.json({ appointment: updated });
  } catch (error) {
    console.error('Erreur prolongation session:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
