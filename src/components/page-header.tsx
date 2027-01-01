'use client';

import { ReactNode } from 'react';
import { useHeaderBackgroundImage } from '@/lib/use-header-background-image';

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  titleSize?: 'lg' | 'xl';
}

// En-tête de page commun : photo de fond atténuée (inverse du fond général
// de l'appli, voir useHeaderBackgroundImage), légère animation de
// glissement (.bg-pan) et même calque de relief que les boutons
// (.header-relief, voir globals.css) pour rester visuellement cohérent.
export default function PageHeader({ title, subtitle, icon, action, titleSize = 'lg' }: PageHeaderProps) {
  const bgImage = useHeaderBackgroundImage();
  const titleClassName =
    titleSize === 'xl'
      ? 'text-2xl lg:text-4xl font-bold text-white flex items-center gap-3'
      : 'text-2xl lg:text-3xl font-bold text-white flex items-center gap-3';

  return (
    <div className="relative overflow-hidden rounded-2xl mb-8">
      <div
        className="absolute inset-0 bg-pan"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.25,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#121212]/40 via-[#121212]/75 to-[#121212]/95" />
      <div className="absolute inset-0 header-relief" />
      <div className="relative z-10 flex items-center justify-between gap-4 px-5 py-6 lg:px-7 lg:py-8">
        <div>
          <h1 className={titleClassName}>
            {icon}
            {title}
          </h1>
          {subtitle && <p className="text-gray-400 text-sm lg:text-base mt-2">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}
