import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPassword, signUserSession, needsPasswordRehash, hashPassword } from '@/lib/auth';
import { cookies } from 'next/headers';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Sans cette limite, un mot de passe pouvait être deviné par force
    // brute (essais illimités et immédiats depuis la même IP).
    const ip = getClientIp(request);
    if (!checkRateLimit(`login:${ip}`, 20, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Trop de tentatives, réessayez dans quelques minutes' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe sont requis' },
        { status: 400 }
      );
    }

    // Trouver l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    // Vérifier le mot de passe
    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Email ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    // Migration transparente de l'ancien hachage (SHA-256 + sel fixe) vers
    // bcrypt : ne peut se faire qu'ici, pendant qu'on a le mot de passe en
    // clair. N'empêche pas la connexion en cas d'échec (non bloquant).
    if (needsPasswordRehash(user.password)) {
      try {
        const newHash = await hashPassword(password);
        await prisma.user.update({ where: { id: user.id }, data: { password: newHash } });
      } catch (rehashError) {
        console.error('Erreur migration hachage mot de passe:', rehashError);
      }
    }

    // Créer le cookie de session
    const cookieStore = await cookies();
    cookieStore.set('user_id', signUserSession(user.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 jours
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        backgroundUrl: user.backgroundUrl,
        onboardingSeenAt: user.onboardingSeenAt
      },
      message: 'Connexion réussie'
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la connexion' },
      { status: 500 }
    );
  }
}
