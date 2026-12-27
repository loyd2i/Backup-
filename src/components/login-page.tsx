'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import Logo from './logo';
import { User, Building2 } from 'lucide-react';

interface Props {
  referralCode?: string | null;
  initialMode?: 'login' | 'register';
  onBack?: () => void;
}

export default function LoginPage({ referralCode, initialMode, onBack }: Props) {
  const setCurrentPage = useAppStore((state) => state.setCurrentPage);
  const login = useAppStore((state) => state.login);
  const [isRegister, setIsRegister] = useState(initialMode === 'register' || !!referralCode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotResetLink, setForgotResetLink] = useState('');
  const [isSendingForgot, setIsSendingForgot] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });

  // Délai maximal avant d'abandonner une requête de connexion : sans ça, une
  // requête qui ne répond jamais (réseau mobile capricieux, etc.) laisse le
  // bouton indéfiniment sur "Chargement..." sans aucun message d'erreur.
  const LOGIN_TIMEOUT_MS = 12000;

  async function postJson(url: string, body: unknown) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOGIN_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      return res;
    } finally {
      clearTimeout(timeout);
    }
  }

  // Quick login with demo account
  const handleDemoLogin = async (type: 'artiste' | 'studio') => {
    setError('');
    setIsLoading(true);

    const credentials = type === 'artiste'
      ? { email: 'demo@studiolib.fr', password: 'demo123' }
      : { email: 'studio@studiolib.fr', password: 'demo123' };

    try {
      const res = await postJson('/api/auth/login', credentials);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue');
        setIsLoading(false);
        return;
      }

      login(data.user);
      setIsLoading(false);
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === 'AbortError'
          ? 'La connexion prend trop de temps. Vérifiez votre connexion internet et réessayez.'
          : 'Erreur de connexion au serveur'
      );
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister
        ? { ...formData, role: 'artiste', referralCode }
        : { email: formData.email, password: formData.password };

      const res = await postJson(endpoint, body);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue');
        setIsLoading(false);
        return;
      }

      // Login success
      login(data.user);
      setIsLoading(false);
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === 'AbortError'
          ? 'La connexion prend trop de temps. Vérifiez votre connexion internet et réessayez.'
          : 'Erreur de connexion au serveur'
      );
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingForgot(true);
    setForgotMessage('');
    setForgotResetLink('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await res.json();
      setForgotMessage(data.message || 'Une erreur est survenue');
      if (data.resetLink) {
        setForgotResetLink(data.resetLink);
      }
    } catch {
      setForgotMessage('Erreur de connexion au serveur');
    } finally {
      setIsSendingForgot(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center px-6 relative">
      {/* Subtle background image */}
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-pan"
        style={{
          backgroundImage: 'url(/background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.15,
          filter: 'blur(0.5px)',
        }}
      />
      {/* Dark overlay for better contrast */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#121212]/20 via-transparent to-[#121212]/40" />
      {/* Lueur bleu/violet "Néon Studio" par-dessus la photo, en mode screen
          pour l'éclairer sans la cacher - garde l'image telle quelle. */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 10% 0%, rgba(37,99,235,0.35), transparent 60%), ' +
            'radial-gradient(ellipse 60% 45% at 100% 100%, rgba(124,58,237,0.22), transparent 60%)',
          mixBlendMode: 'screen',
        }}
      />
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full">
      {onBack && (
        <button
          onClick={onBack}
          className="absolute top-6 left-6 text-gray-400 hover:text-white text-sm transition-colors"
        >
          ← Retour
        </button>
      )}
      {/* Logo */}
      <div className="mb-10">
        <Logo variant="full" size="lg" />
      </div>

      {/* Demo Access Cards */}
      <div className="w-full max-w-md mb-6">
        <p className="text-gray-500 text-sm text-center mb-3">Accès rapide (mode démo)</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleDemoLogin('artiste')}
            disabled={isLoading}
            className="flex items-center gap-3 p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl hover:border-[#6366f1] hover:bg-[#6366f1]/10 transition-all group"
          >
            <div className="w-10 h-10 bg-[#6366f1] rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Artiste</p>
              <p className="text-gray-500 text-xs">demo@studiolib.fr</p>
            </div>
          </button>
          <button
            onClick={() => handleDemoLogin('studio')}
            disabled={isLoading}
            className="flex items-center gap-3 p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl hover:border-[#f59e0b] hover:bg-[#f59e0b]/10 transition-all group"
          >
            <div className="w-10 h-10 bg-[#f59e0b] rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium text-sm">Studio</p>
              <p className="text-gray-500 text-xs">studio@studiolib.fr</p>
            </div>
          </button>
        </div>
        <p className="text-gray-600 text-xs text-center mt-2">Mot de passe: demo123</p>
      </div>

      {/* Divider */}
      <div className="w-full max-w-md flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-[#2a2a2a]" />
        <span className="text-gray-500 text-sm">ou</span>
        <div className="flex-1 h-px bg-[#2a2a2a]" />
      </div>

      {/* Form */}
      <div className="w-full max-w-md space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">
            {isRegister ? 'Créer un compte' : 'Connexion'}
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            {isRegister 
              ? 'Rejoignez la communauté Studiolib' 
              : 'Accédez à votre espace personnel'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && referralCode && (
            <p className="text-center text-sm text-[#6366f1] bg-[#6366f1]/10 rounded-lg py-2 px-3">
              Tu rejoins Studiolib grâce à une invitation 🎉
            </p>
          )}
          {isRegister && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white text-sm font-medium">
                  Nom complet
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-[#1a1a1a] border-0 text-white placeholder:text-gray-500 h-12 rounded-lg focus:ring-2 focus:ring-[#6366f1]"
                  placeholder="Votre nom"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-white text-sm font-medium">
                  Téléphone (optionnel)
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="bg-[#1a1a1a] border-0 text-white placeholder:text-gray-500 h-12 rounded-lg focus:ring-2 focus:ring-[#6366f1]"
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-white text-sm font-medium">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-[#1a1a1a] border-0 text-white placeholder:text-gray-500 h-12 rounded-lg focus:ring-2 focus:ring-[#6366f1]"
              placeholder="votre@email.com"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-white text-sm font-medium">
              Mot de passe
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="bg-[#1a1a1a] border-0 text-white placeholder:text-gray-500 h-12 rounded-lg focus:ring-2 focus:ring-[#6366f1]"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-white text-black hover:bg-gray-200 h-12 rounded-lg font-semibold text-base transition-all disabled:opacity-50"
          >
            {isLoading ? 'Chargement...' : isRegister ? 'Créer mon compte' : 'Connexion'}
          </Button>
        </form>

        {!isRegister && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(true);
                setForgotEmail(formData.email);
                setForgotMessage('');
                setForgotResetLink('');
              }}
              className="text-gray-400 text-sm hover:text-white transition-colors"
            >
              Mot de passe oublié ?
            </button>
          </div>
        )}

        <p className="text-center text-gray-400 text-sm">
          {isRegister ? 'Déjà inscrit ?' : "Pas encore inscrit ?"}{' '}
          <button
            type="button"
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            className="text-white hover:text-[#6366f1] transition-colors font-medium"
          >
            {isRegister ? 'Se connecter' : 'Créer un compte'}
          </button>
        </p>
      </div>
      </div>

      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pb-6 px-4">
        {[
          { href: '/mentions-legales', label: 'Mentions légales' },
          { href: '/cgu', label: "CGU" },
          { href: '/cgv', label: 'CGV' },
          { href: '/confidentialite', label: 'Confidentialité' },
        ].map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-gray-400 text-xs transition-colors"
          >
            {link.label}
          </a>
        ))}
      </div>

      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-sm p-6 space-y-4">
            <h2 className="text-white font-semibold text-lg">Mot de passe oublié</h2>

            {forgotResetLink ? (
              <div className="space-y-3">
                <p className="text-gray-400 text-sm">{forgotMessage}</p>
                <p className="text-gray-500 text-xs">
                  Pas d&apos;envoi d&apos;e-mail réel en démo : voici le lien directement.
                </p>
                <a
                  href={forgotResetLink}
                  className="block bg-[#2a2a2a] text-[#818cf8] text-sm rounded-lg p-3 break-all hover:text-white transition-colors"
                >
                  {forgotResetLink}
                </a>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-3">
                <p className="text-gray-400 text-sm">
                  Indiquez votre adresse e-mail, un lien de réinitialisation sera généré.
                </p>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="w-full bg-[#2a2a2a] text-white placeholder:text-gray-500 rounded-lg h-11 px-4 focus:outline-none focus:ring-2 focus:ring-[#6366f1]"
                  required
                />
                {forgotMessage && (
                  <p className="text-gray-400 text-sm">{forgotMessage}</p>
                )}
                <button
                  type="submit"
                  disabled={isSendingForgot}
                  className="w-full bg-[#6366f1] text-white h-11 rounded-lg font-medium hover:bg-[#5558e3] transition-colors disabled:opacity-50"
                >
                  {isSendingForgot ? 'Envoi...' : 'Envoyer le lien'}
                </button>
              </form>
            )}

            <button
              onClick={() => setShowForgotPassword(false)}
              className="w-full text-center text-gray-500 text-sm hover:text-white transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
