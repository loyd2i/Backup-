import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sendTransactionalEmail } from '@/lib/email';

// POST - Demande de réinitialisation de mot de passe.
// Envoi réel via Resend si RESEND_API_KEY est configurée. Sinon (dev, ou
// instance pas encore branchée) : le lien est seulement journalisé dans
// EmailLog et renvoyé directement dans la réponse (voir plus bas, hors prod
// uniquement - en prod sans fournisseur configuré le lien reste introuvable,
// c'est pourquoi configurer Resend avant la mise en ligne est indispensable).
export async function POST(request: NextRequest) {
  try {
    // Limite les demandes en masse (spam d'e-mails vers une victime une fois
    // l'envoi réel branché, et énumération d'adresses existantes).
    const ip = getClientIp(request);
    if (!checkRateLimit(`forgot-password:${ip}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Trop de tentatives, réessayez plus tard' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'E-mail requis' }, { status: 400 });
    }

    const genericMessage = 'Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé.';

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Ne pas révéler si l'adresse existe ou non.
      return NextResponse.json({ message: genericMessage });
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h

    await prisma.passwordResetToken.create({
      data: { userId: user.id, token, expiresAt }
    });

    const resetLink = `${request.nextUrl.origin}/reset-password?token=${token}`;
    const subject = 'Réinitialisation de votre mot de passe Studiolib';
    const hasRealProvider = Boolean(process.env.RESEND_API_KEY);

    const result = hasRealProvider
      ? await sendTransactionalEmail({
          to: user.email,
          subject,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; padding: 30px; border-radius: 10px;">
              <h1 style="color: #6366f1; text-align: center;">Réinitialisation de mot de passe</h1>
              <p style="color: #fff; font-size: 16px;">Bonjour ${user.name},</p>
              <p style="color: #ccc;">Une demande de réinitialisation de mot de passe a été effectuée pour votre compte Studiolib.</p>
              <p style="text-align: center; margin: 30px 0;">
                <a href="${resetLink}" style="background: #6366f1; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Réinitialiser mon mot de passe</a>
              </p>
              <p style="color: #666; font-size: 13px;">Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
              <p style="color: #666; text-align: center; margin-top: 30px;">Studiolib</p>
            </div>
          `,
        })
      : { delivered: false };

    const delivered = !hasRealProvider || result.delivered;

    await prisma.emailLog.create({
      data: {
        userId: user.id,
        email: user.email,
        type: 'password_reset',
        subject,
        status: delivered ? 'sent' : 'failed'
      }
    });

    console.log(`📧 Email ${hasRealProvider ? 'envoyé' : 'simulé'} (password_reset) à ${user.email} : ${resetLink}`);

    // Le lien ne doit jamais transiter par la réponse API en production : sans
    // envoi d'e-mail réel, le seul moyen de le récupérer en dev/démo reste de
    // le renvoyer ici, mais en prod ce serait une prise de compte instantanée
    // pour quiconque connaît l'adresse e-mail de la victime.
    if (process.env.NODE_ENV !== 'production') {
      return NextResponse.json({ message: genericMessage, resetLink });
    }

    return NextResponse.json({ message: genericMessage });
  } catch (error) {
    console.error('Erreur demande réinitialisation:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
