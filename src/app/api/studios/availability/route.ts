import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const WINDOW_DAYS: Record<string, number> = {
  today: 1,
  '3days': 3,
  '7days': 7,
};

// GET - Studios ayant au moins un créneau de 2h réellement libre (planning
// hebdomadaire + blocages + rendez-vous déjà pris) dans la fenêtre demandée.
// Reprend exactement la même logique que /api/studios/[id]/slots, appliquée
// en masse à tous les studios pour servir le filtre "Disponibilité".
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const window = searchParams.get('window') || 'today';
    const daysAhead = WINDOW_DAYS[window];
    if (!daysAhead) {
      return NextResponse.json({ error: 'Fenêtre invalide' }, { status: 400 });
    }

    const studios = await prisma.studio.findMany({
      where: { isActive: true },
      select: { id: true },
    });
    const studioIds = studios.map((s) => s.id);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endDate = new Date(startOfToday);
    endDate.setDate(endDate.getDate() + daysAhead);

    const [availabilities, blocks, appointments] = await Promise.all([
      prisma.availability.findMany({ where: { studioId: { in: studioIds } } }),
      prisma.studioBlock.findMany({
        where: { studioId: { in: studioIds }, date: { gte: startOfToday, lt: endDate } },
      }),
      prisma.appointment.findMany({
        where: {
          studioId: { in: studioIds },
          date: { gte: startOfToday, lt: endDate },
          status: { not: 'cancelled' },
        },
      }),
    ]);

    const availByKey = new Map(availabilities.map((a) => [`${a.studioId}_${a.dayOfWeek}`, a]));
    const dateKey = (d: Date) => d.toISOString().split('T')[0];

    const availableStudioIds = new Set<string>();

    for (let d = 0; d < daysAhead; d++) {
      const date = new Date(startOfToday);
      date.setDate(date.getDate() + d);
      const dayOfWeek = date.getDay();
      const dStr = dateKey(date);

      for (const studioId of studioIds) {
        if (availableStudioIds.has(studioId)) continue;

        const availability = availByKey.get(`${studioId}_${dayOfWeek}`);
        if (availability && !availability.isActive) continue;

        const startHour = availability?.startTime ? parseInt(availability.startTime.split(':')[0]) : 10;
        const endHour = availability?.endTime ? parseInt(availability.endTime.split(':')[0]) : 22;

        const dayBlocks = blocks.filter((b) => b.studioId === studioId && dateKey(b.date) === dStr);
        const dayAppointments = appointments.filter((a) => a.studioId === studioId && dateKey(a.date) === dStr);

        for (let hour = startHour; hour < endHour; hour += 2) {
          const isBlocked = dayBlocks.some((block) => {
            if (!block.startTime) return true;
            const blockStart = parseInt(block.startTime.split(':')[0]);
            const blockEnd = block.endTime ? parseInt(block.endTime.split(':')[0]) : 24;
            return hour >= blockStart && hour < blockEnd;
          });
          if (isBlocked) continue;

          const isBooked = dayAppointments.some((apt) => {
            const aptStart = parseInt(apt.startTime.split(':')[0]);
            const aptEnd = parseInt(apt.endTime.split(':')[0]);
            return (hour >= aptStart && hour < aptEnd) || (hour + 2 > aptStart && hour <= aptStart);
          });
          if (isBooked) continue;

          const slotDate = new Date(`${dStr}T${hour.toString().padStart(2, '0')}:00:00`);
          if (slotDate < now) continue;

          availableStudioIds.add(studioId);
          break;
        }
      }
    }

    return NextResponse.json({ studioIds: Array.from(availableStudioIds) });
  } catch (error) {
    console.error('Erreur vérification disponibilité:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
