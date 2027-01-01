'use client';

import { useState, useEffect } from 'react';
import { useAppStore, PageType } from '@/lib/store';
import { Home, Calendar, Music, MessageSquare, Settings, Menu, X, MessageCircle, Building2, Users, FileText, BarChart3, Cast, Share2, ShoppingBag, Palette, Package } from 'lucide-react';
import NotificationBell from './notification-bell';
import MobileGridNav from './mobile-grid-nav';
import OnboardingTour from './onboarding-tour';
import { getStoredNavStyle, NAV_STYLE_CHANGE_EVENT, type NavStyle } from '@/lib/nav-preference';
import { ONBOARDING_REPLAY_EVENT } from '@/lib/onboarding';
import { THEMES, getStoredTheme, applyTheme } from '@/lib/theme';

// Petit badge rouge façon "non lus", réutilisé sur l'icône Messagerie (vrais
// messages non lus) et Forum Son (réponses non lues à vos posts, dérivées
// du centre de notifications). Sondage léger : pas de temps réel, mais ça
// suffit à donner une impression de vie sans websocket.
function NavUnreadBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 bg-[#ef4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
      {count > 9 ? '9+' : count}
    </span>
  );
}

interface Props {
  children: React.ReactNode;
  isStudioMode?: boolean;
}

const artistNavItems: { id: PageType; label: string; icon: React.ElementType }[] = [
  { id: 'accueil', label: 'Accueil', icon: Home },
  { id: 'rendezvous', label: 'Rendez-vous', icon: Calendar },
  { id: 'creations', label: 'Créations', icon: Music },
  { id: 'messagerie', label: 'Messagerie', icon: MessageSquare },
  { id: 'reglages', label: 'Réglages', icon: Settings },
];

const studioNavItems: { id: PageType; label: string; icon: React.ElementType }[] = [
  { id: 'accueil', label: 'Tableau de bord', icon: BarChart3 },
  { id: 'rendezvous', label: 'Rendez-vous', icon: Calendar },
  { id: 'creations', label: 'Projets', icon: Music },
  { id: 'messagerie', label: 'Messages Clients', icon: Users },
  { id: 'reglages', label: 'Réglages', icon: Settings },
];

export default function AppLayout({ children, isStudioMode = false }: Props) {
  const currentPage = useAppStore((state) => state.currentPage);
  const setCurrentPage = useAppStore((state) => state.setCurrentPage);
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = isStudioMode ? studioNavItems : artistNavItems;
  const [messagesUnread, setMessagesUnread] = useState(0);
  const [forumUnread, setForumUnread] = useState(0);
  const [navStyle, setNavStyle] = useState<NavStyle>('bars');
  const [studioBackgroundUrl, setStudioBackgroundUrl] = useState<string | null>(null);
  const [themeIndex, setThemeIndex] = useState(0);

  // Thème courant pour l'icône d'accès rapide - lu après montage pour éviter
  // un mismatch serveur/client (localStorage n'existe pas côté serveur).
  useEffect(() => {
    const current = getStoredTheme();
    setThemeIndex(Math.max(0, THEMES.findIndex((t) => t.id === current)));
  }, []);

  const cycleTheme = () => {
    const next = (themeIndex + 1) % THEMES.length;
    applyTheme(THEMES[next].id);
    setThemeIndex(next);
  };

  // Le nom du thème "Bleu nuit" embarque un "(actuel)" pensé pour la liste
  // de la page Réglages (il indique le thème par défaut à l'inscription) -
  // à retirer ici, sous peine d'afficher "Bleu nuit (actuel)" sur l'icône
  // de raccourci même quand ce n'est plus vraiment le thème actif.
  const themeDisplayName = (THEMES[themeIndex]?.name ?? '').replace(/\s*\(actuel\)\s*$/, '');

  // En mode studio, le fond personnalisé appartient au studio (pas à
  // l'utilisateur) : on va chercher celui que ce studio_owner possède.
  useEffect(() => {
    if (!isStudioMode || !user) return;
    fetch('/api/studios')
      .then((res) => res.json())
      .then((data) => {
        const owned = (data.studios || []).find((s: { ownerId?: string; backgroundUrl?: string | null }) => s.ownerId === user.id);
        setStudioBackgroundUrl(owned?.backgroundUrl || null);
      })
      .catch(() => {});
  }, [isStudioMode, user]);

  // Lu après montage seulement (localStorage) pour que le rendu serveur et
  // le premier rendu client restent identiques.
  useEffect(() => {
    setNavStyle(getStoredNavStyle());
    const handleChange = (e: Event) => setNavStyle((e as CustomEvent<NavStyle>).detail);
    window.addEventListener(NAV_STYLE_CHANGE_EVENT, handleChange);
    return () => window.removeEventListener(NAV_STYLE_CHANGE_EVENT, handleChange);
  }, []);

  // Didacticiel d'accueil : affiché une seule fois, à la toute première
  // connexion (onboardingSeenAt encore vide côté serveur), et rouvrable à
  // tout moment depuis Réglages > Revoir le didacticiel (voir onboarding.ts).
  const [showOnboarding, setShowOnboarding] = useState(false);
  useEffect(() => {
    if (user && !user.onboardingSeenAt) setShowOnboarding(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    const handleReplay = () => setShowOnboarding(true);
    window.addEventListener(ONBOARDING_REPLAY_EVENT, handleReplay);
    return () => window.removeEventListener(ONBOARDING_REPLAY_EVENT, handleReplay);
  }, []);

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    if (user && !user.onboardingSeenAt) {
      fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markOnboardingSeen: true }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.user) setUser({ ...user, onboardingSeenAt: data.user.onboardingSeenAt });
        })
        .catch(() => {});
    }
  };

  // Les 5 destinations principales + les 5 raccourcis d'en-tête (Forum,
  // E-Studio, Onelib, Kit artiste, Marketplace), réunis pour le menu carré mobile.
  const gridNavItems = [
    ...navItems.map((item) => ({
      ...item,
      badge: item.id === 'messagerie' ? messagesUnread : undefined,
    })),
    { id: 'forum' as PageType, label: 'Forum Son', icon: MessageCircle, badge: forumUnread },
    { id: 'e-studio' as PageType, label: 'E-Studio', icon: Cast },
    { id: 'onelib' as PageType, label: 'Onelib', icon: Share2 },
    { id: 'onelib-kit' as PageType, label: 'Kit artiste', icon: Package },
    { id: 'marketplace' as PageType, label: 'Marketplace', icon: ShoppingBag },
  ];

  useEffect(() => {
    if (!user) return;
    const fetchBadges = async () => {
      try {
        const [messagesRes, notifRes] = await Promise.all([
          fetch('/api/messages'),
          fetch('/api/notifications'),
        ]);
        const messagesData = await messagesRes.json();
        setMessagesUnread(messagesData.totalUnread || 0);
        const notifData = await notifRes.json();
        const unreadForumReplies = (notifData.notifications || []).filter(
          (n: { type: string; readAt: string | null }) => n.type === 'forum_reply' && !n.readAt
        ).length;
        setForumUnread(unreadForumReplies);
      } catch {
        // best-effort : les badges restent simplement à leur dernière valeur connue
      }
    };
    fetchBadges();
    const interval = setInterval(fetchBadges, 30_000);
    return () => clearInterval(interval);
  }, [user]);

  const handleNavClick = (page: PageType) => {
    setCurrentPage(page);
    setSidebarOpen(false);
  };

  const goToMenu = () => {
    setCurrentPage('accueil');
    setSidebarOpen(false);
  };

  // Background image based on mode
  const bgImage = isStudioMode
    ? (studioBackgroundUrl || '/background-studio.jpg')
    : (user?.backgroundUrl || '/background.jpg');
  const bgOverlay = isStudioMode 
    ? 'from-[#121212]/30 via-transparent to-[#121212]/50' 
    : 'from-[#121212]/20 via-transparent to-[#121212]/40';

  return (
    <div className="min-h-screen bg-[#121212] relative">
      {/* Subtle background image */}
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-pan"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.15,
          filter: 'blur(0.5px)',
        }}
      />
      {/* Dark overlay for better contrast */}
      <div className={`fixed inset-0 z-0 pointer-events-none bg-gradient-to-b ${bgOverlay}`} />
      {/* Lueur/texture par-dessus la photo, propre à chaque thème choisi en
          Réglages > Apparence (voir .theme-glow dans globals.css) - invisible
          par défaut, ne remplace jamais la photo elle-même. */}
      <div className="fixed inset-0 z-0 pointer-events-none theme-glow" />
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-[#1a1a1a] border-r border-[#2a2a2a] flex-col z-40">
        {/* Logo - Cliquable pour revenir au menu */}
        <button
          onClick={goToMenu}
          className="p-6 border-b border-[#2a2a2a] hover:bg-[#222] transition-colors cursor-pointer"
        >
          <img src="/logo-text.png" alt="Studiolib" width={150} height={52} />
        </button>

        {/* Studio Badge */}
        {isStudioMode && (
          <div className="px-4 py-3 border-b border-[#2a2a2a]">
            <div className="flex items-center gap-2 bg-[#f59e0b]/10 text-[#f59e0b] px-3 py-2 rounded-xl">
              <Building2 className="w-4 h-4" />
              <span className="text-sm font-medium">Mode Studio</span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-[#6366f1]/30 btn-glass text-white'
                        : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
                    }`}
                  >
                    <span className="relative">
                      <Icon className="w-4 h-4" />
                      {item.id === 'messagerie' && <NavUnreadBadge count={messagesUnread} />}
                    </span>
                    <span className="font-medium text-sm">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          
          {/* Forum + E-Studio Buttons */}
          <div className="mt-6 pt-6 border-t border-[#2a2a2a] space-y-2">
            <button
              onClick={() => handleNavClick('forum')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'forum'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]'
              }`}
            >
              <span className="relative">
                <MessageCircle className="w-4 h-4" />
                <NavUnreadBadge count={forumUnread} />
              </span>
              <span className="font-medium text-sm">Forum Son</span>
            </button>
            <button
              onClick={() => handleNavClick('e-studio')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'e-studio'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]'
              }`}
            >
              <Cast className="w-4 h-4" />
              <span className="font-medium text-sm">E-Studio</span>
            </button>
            <button
              onClick={() => handleNavClick('onelib')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'onelib'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span className="font-medium text-sm">Onelib</span>
            </button>
            <button
              onClick={() => handleNavClick('marketplace')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'marketplace'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'bg-[#2a2a2a] text-white hover:bg-[#3a3a3a]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-medium text-sm">Marketplace</span>
            </button>
          </div>
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-[#2a2a2a]">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className={`w-10 h-10 ${isStudioMode ? 'bg-[#f59e0b]' : 'bg-[#6366f1]'} rounded-full flex items-center justify-center`}>
              <span className="text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'Utilisateur'}</p>
              <p className="text-gray-500 text-sm capitalize">
                {isStudioMode ? 'Propriétaire Studio' : user?.role || 'artiste'}
              </p>
            </div>
          </div>
          {/* Accès rapide : changement de thème + Kit artiste (liens, QR
              codes, visuels de partage et kits de distribution de toutes
              les sorties, réunis sur une page de lecture seule). */}
          <div className="flex items-center gap-2 px-4 pt-1">
            <button
              onClick={cycleTheme}
              title={`Thème : ${themeDisplayName} (cliquer pour changer)`}
              className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-[#2a2a2a] hover:bg-[#3a3a3a] transition-colors text-gray-400 hover:text-white"
            >
              <Palette className="w-4 h-4" />
              <span
                className="absolute bottom-1 right-1 w-2 h-2 rounded-full border border-[#1a1a1a]"
                style={{ background: THEMES[themeIndex]?.swatches[2] }}
              />
            </button>
            <button
              onClick={() => handleNavClick('onelib-kit')}
              title="Kit artiste : liens, QR codes, visuels et kits de distribution"
              className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#2a2a2a] hover:bg-[#3a3a3a] transition-colors text-gray-400 hover:text-white"
            >
              <Package className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Header - logo centré : rond sur desktop (texte déjà dans la sidebar), texte sur mobile (rond déjà dans le menu) */}
      <header className="fixed top-0 left-0 right-0 lg:left-64 bg-[#1a1a1a] border-b border-[#2a2a2a] z-40">
        <div className="flex items-center justify-end px-4 py-3">
          {/* Center: Logo (clickable) */}
          <button
            onClick={goToMenu}
            className="absolute left-1/2 -translate-x-1/2 hover:opacity-80 transition-opacity"
          >
            <img src="/logo-icon.png" alt="Studiolib" width={40} height={40} className="hidden lg:block" />
            <img src="/logo-text.png" alt="Studiolib" width={110} height={38} className="lg:hidden" />
          </button>

          {/* Right: Forum + Menu buttons */}
          <div className="flex items-center gap-2">
            {isStudioMode && (
              <span className="hidden sm:inline-flex items-center gap-1 bg-[#f59e0b]/20 text-[#f59e0b] px-2 py-1 rounded-lg text-xs font-medium">
                <Building2 className="w-3 h-3" />
                Studio
              </span>
            )}
            <button
              onClick={() => handleNavClick('forum')}
              className={`p-2 rounded-lg transition-colors ${navStyle === 'grid' ? 'hidden lg:inline-flex' : 'hidden sm:inline-flex'} ${
                currentPage === 'forum'
                  ? 'bg-[#6366f1]/30 btn-glass text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
              }`}
            >
              <span className="relative">
                <MessageCircle className="w-5 h-5" />
                <NavUnreadBadge count={forumUnread} />
              </span>
            </button>
            <button
              onClick={() => handleNavClick('e-studio')}
              className={`p-2 rounded-lg transition-colors ${navStyle === 'grid' ? 'hidden lg:inline-flex' : 'hidden sm:inline-flex'} ${
                currentPage === 'e-studio'
                  ? 'bg-[#6366f1]/30 btn-glass text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
              }`}
              title="E-Studio"
            >
              <Cast className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleNavClick('onelib')}
              className={`p-2 rounded-lg transition-colors ${navStyle === 'grid' ? 'hidden lg:inline-flex' : 'hidden sm:inline-flex'} ${
                currentPage === 'onelib'
                  ? 'bg-[#6366f1]/30 btn-glass text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
              }`}
              title="Onelib"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleNavClick('marketplace')}
              className={`p-2 rounded-lg transition-colors ${navStyle === 'grid' ? 'hidden lg:inline-flex' : 'hidden sm:inline-flex'} ${
                currentPage === 'marketplace'
                  ? 'bg-[#6366f1]/30 btn-glass text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
              }`}
              title="Marketplace"
            >
              <ShoppingBag className="w-5 h-5" />
            </button>
            <NotificationBell />
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 text-white hover:bg-[#2a2a2a] rounded-lg transition-colors ${navStyle === 'grid' ? 'hidden' : 'lg:hidden'}`}
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay - remplacé par le menu carré flottant en navStyle "grid" */}
      {navStyle === 'bars' && sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`${navStyle === 'grid' ? 'hidden' : 'lg:hidden'} fixed top-0 right-0 bottom-0 w-64 bg-[#1a1a1a]/55 backdrop-blur-2xl backdrop-saturate-150 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-[#2a2a2a]">
          <button onClick={goToMenu} className="hover:opacity-80">
            <img src="/logo-icon.png" alt="Studiolib" width={56} height={56} />
          </button>
        </div>
        
        {/* Studio Badge Mobile */}
        {isStudioMode && (
          <div className="px-4 py-3 border-b border-[#2a2a2a]">
            <div className="flex items-center gap-2 bg-[#f59e0b]/10 text-[#f59e0b] px-3 py-2 rounded-xl">
              <Building2 className="w-4 h-4" />
              <span className="text-sm font-medium">Mode Studio</span>
            </div>
          </div>
        )}
        
        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-[#6366f1]/30 btn-glass text-white'
                        : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
                    }`}
                  >
                    <span className="relative">
                      <Icon className="w-4 h-4" />
                      {item.id === 'messagerie' && <NavUnreadBadge count={messagesUnread} />}
                    </span>
                    <span className="font-medium text-sm">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          
          {/* Forum + E-Studio in mobile menu */}
          <div className="mt-4 pt-4 border-t border-[#2a2a2a] space-y-2">
            <button
              onClick={() => handleNavClick('forum')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'forum'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
              }`}
            >
              <span className="relative">
                <MessageCircle className="w-4 h-4" />
                <NavUnreadBadge count={forumUnread} />
              </span>
              <span className="font-medium text-sm">Forum Son</span>
            </button>
            <button
              onClick={() => handleNavClick('e-studio')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'e-studio'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
              }`}
            >
              <Cast className="w-4 h-4" />
              <span className="font-medium text-sm">E-Studio</span>
            </button>
            <button
              onClick={() => handleNavClick('onelib')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'onelib'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span className="font-medium text-sm">Onelib</span>
            </button>
            <button
              onClick={() => handleNavClick('marketplace')}
              className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all ${
                currentPage === 'marketplace'
                  ? 'bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white'
                  : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-medium text-sm">Marketplace</span>
            </button>
          </div>

          {/* Accès rapide : mêmes raccourcis que sur la sidebar desktop
              (voir plus haut), pour qu'ils soient aussi directement
              accessibles depuis le menu mobile. */}
          <div className="mt-4 pt-4 border-t border-[#2a2a2a] space-y-1">
            <button
              onClick={cycleTheme}
              className="relative flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-gray-400 hover:bg-[#2a2a2a] hover:text-white transition-all"
            >
              <span className="relative">
                <Palette className="w-4 h-4" />
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#1a1a1a]"
                  style={{ background: THEMES[themeIndex]?.swatches[2] }}
                />
              </span>
              <span className="font-medium text-sm">Thème : {themeDisplayName}</span>
            </button>
            <button
              onClick={() => handleNavClick('onelib-kit')}
              className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-gray-400 hover:bg-[#2a2a2a] hover:text-white transition-all"
            >
              <Package className="w-4 h-4" />
              <span className="font-medium text-sm">Kit artiste</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 pb-20 lg:pb-6 min-h-screen">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation - remplacée par le menu carré flottant en navStyle "grid" */}
      {navStyle === 'bars' && (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-[#2a2a2a] px-2 py-2 z-40">
          <div className="flex justify-around items-center max-w-lg mx-auto">
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex flex-col items-center justify-center py-2 px-2 rounded-lg transition-all ${
                    isActive
                      ? isStudioMode ? 'text-[#f59e0b]' : 'text-[#6366f1]'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <span className="relative">
                    <Icon className={`w-5 h-5 mb-1 ${isActive ? 'stroke-[2.5]' : ''}`} />
                    {item.id === 'messagerie' && <NavUnreadBadge count={messagesUnread} />}
                  </span>
                  <span className={`text-[10px] ${isActive ? 'font-medium' : ''}`}>
                    {item.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {navStyle === 'grid' && (
        <MobileGridNav
          items={gridNavItems}
          currentPage={currentPage}
          isStudioMode={isStudioMode}
          onNavigate={handleNavClick}
          themeAction={{
            label: `Thème : ${themeDisplayName}`,
            swatch: THEMES[themeIndex]?.swatches[2] ?? '#6366f1',
            onClick: cycleTheme,
          }}
        />
      )}

      {showOnboarding && (
        <OnboardingTour isStudioMode={isStudioMode} onClose={handleCloseOnboarding} />
      )}
    </div>
  );
}
