'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';

// Image de fond des en-têtes de page : l'inverse de celle affichée en fond
// général de l'appli (app-layout.tsx) - en mode artiste on montre la photo
// du studio, en mode studio celle de l'artiste. Donne un peu de relief
// visuel sans jamais dupliquer exactement la même image partout.
export function useHeaderBackgroundImage(): string {
  const user = useAppStore((state) => state.user);
  const isStudioMode = user?.role === 'studio_owner';
  const [studioBackgroundUrl, setStudioBackgroundUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch('/api/studios')
      .then((res) => res.json())
      .then((data) => {
        const owned = (data.studios || []).find(
          (s: { ownerId?: string; backgroundUrl?: string | null }) => s.ownerId === user.id
        );
        setStudioBackgroundUrl(owned?.backgroundUrl || null);
      })
      .catch(() => {});
  }, [user]);

  return isStudioMode
    ? (user?.backgroundUrl || '/background.jpg')
    : (studioBackgroundUrl || '/background-studio.jpg');
}
