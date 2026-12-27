import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

function splitGenres(value: string): string[] {
  return value.split(',').map((g) => g.trim().toLowerCase()).filter(Boolean);
}

// GET - Studios dont des tracks déjà travaillées partagent un style musical
// avec celui déclaré par l'artiste (Réglages > Genre musical). Le style d'un
// studio n'est jamais déclaré par lui-même : il se déduit des genres réels
// des tracks qui lui sont rattachées (Track.studioId + Track.genre), pour
// rester un signal honnête plutôt qu'une auto-promotion.
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const userGenres = splitGenres(user.genre || '');
    if (!userGenres.length) {
      return NextResponse.json({ studios: [] });
    }

    const tracks = await prisma.track.findMany({
      where: { studioId: { not: null }, genre: { not: null } },
      select: { studioId: true, genre: true },
    });

    const matchCount = new Map<string, number>();
    for (const track of tracks) {
      if (!track.studioId || !track.genre) continue;
      const trackGenres = splitGenres(track.genre);
      if (trackGenres.some((g) => userGenres.includes(g))) {
        matchCount.set(track.studioId, (matchCount.get(track.studioId) || 0) + 1);
      }
    }

    const rankedStudioIds = [...matchCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([studioId]) => studioId);

    if (!rankedStudioIds.length) {
      return NextResponse.json({ studios: [] });
    }

    const studios = await prisma.studio.findMany({
      where: { id: { in: rankedStudioIds }, isActive: true },
      include: { _count: { select: { appointments: true, tracks: true } } },
    });

    const sorted = rankedStudioIds
      .map((id) => studios.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => !!s);

    return NextResponse.json({ studios: sorted, matchedGenre: user.genre });
  } catch (error) {
    console.error('Erreur studios recommandés:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
