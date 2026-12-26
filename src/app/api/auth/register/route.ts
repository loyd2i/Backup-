import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, signUserSession } from '@/lib/auth';
import { cookies } from 'next/headers';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Limite la création de comptes en masse depuis la même IP (spam,
    // automatisation de parrainage, etc.).
    const ip = getClientIp(request);
    if (!checkRateLimit(`register:${ip}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Trop de tentatives, réessayez plus tard' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password, name, phone, role, referralCode } = body;

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, mot de passe et nom sont requis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }

    // Hasher le mot de passe
    const hashedPassword = await hashPassword(password);

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone: phone || null,
        role: role || 'artiste'
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true
      }
    });

    // Parrainage (voir BUSINESS-PLAN.md "Croissance et rétention") : la
    // récompense n'est accordée qu'à la première session menée à terme du
    // filleul (voir src/lib/referrals.ts), pas à l'inscription elle-même.
    if (referralCode && referralCode !== user.id) {
      const referrer = await prisma.user.findUnique({ where: { id: referralCode } });
      if (referrer) {
        await prisma.referral.create({
          data: { referrerId: referrer.id, referredUserId: user.id },
        });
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

    return NextResponse.json({ user, message: 'Compte créé avec succès' }, { status: 201 });
  } catch (error) {
    console.error('Erreur inscription:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du compte' },
      { status: 500 }
    );
  }
}
