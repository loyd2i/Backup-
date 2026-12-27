// Envoi d'e-mail transactionnel réel via Resend (resend.com), partagé par
// toutes les routes qui envoient un e-mail (confirmations de rendez-vous,
// réinitialisation de mot de passe...).
//
// Si RESEND_API_KEY n'est pas configurée (dev, ou instance pas encore
// branchée), l'envoi reste simulé : la fonction renvoie `delivered: false`
// sans tenter d'appel réseau, et l'appelant continue de ne faire que
// journaliser l'e-mail comme avant.
export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ delivered: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { delivered: false };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'Studiolib <onboarding@resend.dev>',
        to: params.to,
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error(`Resend a refusé l'envoi (${res.status}): ${body}`);
      return { delivered: false, error: `resend_${res.status}` };
    }

    return { delivered: true };
  } catch (error) {
    console.error('Erreur réseau envoi Resend:', error);
    return { delivered: false, error: 'network_error' };
  }
}
