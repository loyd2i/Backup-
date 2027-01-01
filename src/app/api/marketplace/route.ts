import { NextRequest, NextResponse } from 'next/server';
import { putObject } from '@/lib/storage';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { MUSICAL_KEYS } from '@/lib/music-keys';

// GET - Liste des articles marketplace actifs (public), filtrable par
// catégorie, recherche texte, prix, BPM, tonalité, genre, ou par vendeur
// (?sellerId=me pour ses propres annonces). Le tri et le filtrage fin se
// font en base pour rester correct même avec beaucoup d'annonces.
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const sellerIdParam = searchParams.get('sellerId');
    const search = searchParams.get('search') || '';
    const genre = searchParams.get('genre');
    const key = searchParams.get('key');
    const bpmMin = searchParams.get('bpmMin');
    const bpmMax = searchParams.get('bpmMax');
    const priceMax = searchParams.get('priceMax');
    const sort = searchParams.get('sort') || 'recent';

    let sellerId: string | undefined;
    if (sellerIdParam === 'me') {
      const user = await getCurrentUser();
      if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
      sellerId = user.id;
    } else if (sellerIdParam) {
      sellerId = sellerIdParam;
    }

    const bpmFilter: { gte?: number; lte?: number } = {};
    if (bpmMin) bpmFilter.gte = Number(bpmMin);
    if (bpmMax) bpmFilter.lte = Number(bpmMax);

    const items = await prisma.marketplaceItem.findMany({
      where: {
        isActive: sellerId ? undefined : true,
        ...(category ? { category } : {}),
        ...(sellerId ? { sellerId } : {}),
        ...(key ? { key } : {}),
        ...(genre ? { genre: { contains: genre } } : {}),
        ...(Object.keys(bpmFilter).length ? { bpm: bpmFilter } : {}),
        ...(priceMax ? { price: { lte: Number(priceMax) } } : {}),
        ...(search ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
            { genre: { contains: search } },
            { seller: { name: { contains: search } } },
          ],
        } : {}),
      },
      include: {
        seller: { select: { id: true, name: true, avatar: true } },
        _count: { select: { purchases: true } },
      },
      orderBy:
        sort === 'price_asc' ? { price: 'asc' } :
        sort === 'price_desc' ? { price: 'desc' } :
        sort === 'popular' ? { purchases: { _count: 'desc' } } :
        { createdAt: 'desc' },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Erreur récupération marketplace:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST - Publier un article (sample pack ou instru) à vendre
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const price = formData.get('price') as string;
    const bpm = formData.get('bpm') as string | null;
    const key = formData.get('key') as string | null;
    const genre = formData.get('genre') as string | null;
    const audioFile = formData.get('audioFile') as File | null;

    if (!title || !category || !price) {
      return NextResponse.json({ error: 'Titre, catégorie et prix sont requis' }, { status: 400 });
    }
    if (category !== 'sample_pack' && category !== 'instru') {
      return NextResponse.json({ error: 'Catégorie invalide' }, { status: 400 });
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      return NextResponse.json({ error: 'Le prix doit être positif' }, { status: 400 });
    }
    let bpmNum: number | null = null;
    if (bpm) {
      bpmNum = Number(bpm);
      if (!Number.isFinite(bpmNum) || bpmNum <= 0 || bpmNum > 999) {
        return NextResponse.json({ error: 'BPM invalide' }, { status: 400 });
      }
    }
    if (key && !MUSICAL_KEYS.includes(key)) {
      return NextResponse.json({ error: 'Tonalité invalide' }, { status: 400 });
    }
    if (!audioFile || audioFile.size === 0) {
      return NextResponse.json({ error: 'Un fichier audio est requis' }, { status: 400 });
    }

    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const ext = audioFile.name.split('.').pop() || 'mp3';
    const fileName = `${timestamp}-${randomStr}.${ext}`;

    const bytes = await audioFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const audioUrl = await putObject(`marketplace/${fileName}`, buffer, audioFile.type);

    const item = await prisma.marketplaceItem.create({
      data: {
        sellerId: user.id,
        title,
        description: description || null,
        category,
        price: priceNum,
        bpm: bpmNum,
        key: key || null,
        genre: genre || null,
        audioUrl,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Erreur publication article marketplace:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
