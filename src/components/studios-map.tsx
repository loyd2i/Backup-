'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Star } from 'lucide-react';

export interface MapStudio {
  id: string;
  name: string;
  location: string;
  type: string;
  pricePerHour: number;
  rating: number;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
}

// Couleur "home studio" alignée sur le reste de l'app (badge "Home" sur les
// cartes studio) plutôt qu'une couleur néon inventée pour cet écran.
const HOME_STUDIO_COLOR = '#f59e0b';
const FALLBACK_ACCENT = '#2952d9'; // thème "Bleu nuit" par défaut

// Angle hue-rotate() à appliquer après grayscale+sepia (voir le filtre des
// tuiles plus bas) pour que la teinte unique obtenue corresponde à la
// couleur de chaque thème - valeurs calibrées empiriquement sur une vraie
// tuile OpenStreetMap, car sepia() + hue-rotate() ne suit pas une simple
// règle de calcul (clipping de saturation non linéaire).
const TILE_HUE_ROTATE_BY_THEME: Record<string, number> = {
  default: 205,
  'console-noir': -8,
  'neon-studio': 205,
  minimal: 240,
};

// Lit le thème actif (data-theme, posé par src/lib/theme.ts) et sa couleur
// d'accent (--accent), et se met à jour si l'utilisateur change de thème
// pendant qu'il a la carte ouverte - la carte suit le thème choisi au lieu
// d'imposer sa propre couleur, indépendante des 4 thèmes de l'app.
function useMapTheme(): { accent: string; tileHueRotate: number } {
  const [state, setState] = useState({ accent: FALLBACK_ACCENT, tileHueRotate: TILE_HUE_ROTATE_BY_THEME.default });

  useEffect(() => {
    const read = () => {
      const themeId = document.documentElement.getAttribute('data-theme') ?? 'default';
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || FALLBACK_ACCENT;
      const tileHueRotate = TILE_HUE_ROTATE_BY_THEME[themeId] ?? TILE_HUE_ROTATE_BY_THEME.default;
      setState({ accent, tileHueRotate });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return state;
}

function priceIcon(price: number, selected: boolean, isHomeStudio: boolean, themeAccent: string) {
  const accent = isHomeStudio ? HOME_STUDIO_COLOR : themeAccent;
  const bg = selected ? accent : '#07080f';
  const textColor = selected ? '#07080f' : accent;
  const width = 44 + String(price).length * 8;
  return L.divIcon({
    className: 'studiolib-map-marker',
    html: `<div style="
      background:${bg};border:1.5px solid ${accent};color:${textColor};
      width:100%;height:100%;display:flex;align-items:center;justify-content:center;
      border-radius:999px;font:700 12px 'Inter',system-ui,sans-serif;letter-spacing:.02em;
      white-space:nowrap;
      box-shadow:0 0 8px ${accent}, 0 0 18px ${accent}66, 0 2px 10px rgba(0,0,0,0.6);
      transform:scale(${selected ? 1.15 : 1});transition:transform .15s ease;
    ">${price}€</div>`,
    iconSize: [width, 28],
    iconAnchor: [width / 2, 14],
    popupAnchor: [0, -16],
  });
}

// Centre/ajuste la vue sur l'ensemble des studios visibles, sans dépendre
// d'un recalcul manuel de projection (Leaflet s'en charge nativement).
function FitToStudios({ studios }: { studios: MapStudio[] }) {
  const map = useMap();

  useEffect(() => {
    if (studios.length === 0) return;
    if (studios.length === 1) {
      map.setView([studios[0].latitude, studios[0].longitude], 13);
      return;
    }
    const bounds = L.latLngBounds(studios.map((s) => [s.latitude, s.longitude] as [number, number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [studios, map]);

  return null;
}

// Recentre la carte sur le studio sélectionné depuis la liste, façon Airbnb.
function FlyToSelected({ studio }: { studio: MapStudio | null }) {
  const map = useMap();

  useEffect(() => {
    if (!studio) return;
    map.flyTo([studio.latitude, studio.longitude], Math.max(map.getZoom(), 13), { duration: 0.6 });
  }, [studio, map]);

  return null;
}

interface StudiosMapProps {
  studios: MapStudio[];
  center: { lat: number; lng: number };
  selected: MapStudio | null;
  onSelect: (studio: MapStudio) => void;
  onViewDetails: (studioId: string) => void;
}

export default function StudiosMap({ studios, center, selected, onSelect, onViewDetails }: StudiosMapProps) {
  const { accent: themeAccent, tileHueRotate } = useMapTheme();

  return (
    <>
      {/* Look cyberpunk obtenu sur de vraies tuiles OpenStreetMap (gratuites,
          sans clé, sans quota caché) plutôt qu'un fournisseur de tuiles
          sombres tiers. Un simple hue-rotate() sur les tuiles en couleur ne
          marche pas : c'est une rotation unique appliquée à toute l'image,
          donc une teinte qui fait virer le vert des parcs vers le bleu fait
          systématiquement atterrir UNE AUTRE couleur d'origine (les petites
          routes, crème/jaune pâle sur OpenStreetMap) sur le vert à la place
          - le vert ne disparaît jamais, il change juste de support. Une
          tentative avec un calque de teinte séparé (mix-blend-mode) a aussi
          échoué : le pane des tuiles Leaflet fait partie d'un groupe DOM
          opaque (z-index fixe posé par Leaflet) que rien d'extérieur ne
          peut s'intercaler dedans. La seule solution fiable, purement en
          CSS sur les tuiles elles-mêmes : désaturer (grayscale), puis
          appliquer sepia() - qui donne une SEULE teinte brune uniforme,
          quelle que soit la couleur d'origine du pixel - puis faire pivoter
          cette teinte unique vers la couleur du thème actif avec
          hue-rotate(). Comme il n'existe plus qu'une seule teinte après
          sepia(), aucune couleur d'origine (dont le vert) ne peut
          réapparaître. */}
      <style>{`
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-base {
          filter: grayscale(1) invert(1) sepia(1) saturate(3) hue-rotate(${tileHueRotate}deg) brightness(0.78) contrast(1.25);
        }
        /* Calque identique, flouté et éclairci, mélangé en "screen" par-dessus
           le premier : les routes/lignes claires "débordent" doucement sur
           leurs abords (bloom), comme une vraie photo de ville de nuit en
           hauteur. Le fond, déjà sombre, ne gagne presque rien en lumière
           (screen n'ajoute de la lumière qu'où il y en a déjà). */
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-glow {
          filter: grayscale(1) invert(1) sepia(1) saturate(4) hue-rotate(${tileHueRotate}deg) brightness(1.2) contrast(2.3) blur(2.5px);
          mix-blend-mode: screen;
          opacity: 0.32;
        }
        .studiolib-cyberpunk-map::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 450;
          background: repeating-linear-gradient(
            0deg,
            rgba(255, 255, 255, 0.035) 0px,
            rgba(255, 255, 255, 0.035) 1px,
            transparent 1px,
            transparent 3px
          );
          mix-blend-mode: screen;
        }
        .studiolib-cyberpunk-map .leaflet-popup-content-wrapper {
          background: #07080f;
          color: #e6fbff;
          border: 1px solid ${themeAccent};
          box-shadow: 0 0 14px ${themeAccent}55;
          border-radius: 12px;
        }
        .studiolib-cyberpunk-map .leaflet-popup-tip {
          background: #07080f;
          border: 1px solid ${themeAccent};
        }
      `}</style>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        scrollWheelZoom
        className="studiolib-cyberpunk-map"
        style={{ height: '100%', width: '100%', background: '#05060a', position: 'relative' }}
      >
        {/* Tuiles OpenStreetMap standard : gratuites, sans clé API, aucune
            limite d'usage inattendue - contrairement à certains fonds sombres
            "gratuits" qui exigent en réalité une clé passé un faible quota.
            Le rendu sombre/néon vient des filtres CSS ci-dessus, pas des
            tuiles elles-mêmes. Les mêmes tuiles sont chargées deux fois : une
            fois nette (base), une fois floutée/éclaircie en mode "screen"
            (glow) pour l'effet de ville illuminée de nuit - coût réseau
            doublé mais tuiles légères et mises en cache par le navigateur. */}
        <TileLayer
          className="studiolib-tile-base"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <TileLayer className="studiolib-tile-glow" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitToStudios studios={studios} />
        <FlyToSelected studio={selected} />
        {studios.map((studio) => (
          <Marker
            key={studio.id}
            position={[studio.latitude, studio.longitude]}
            icon={priceIcon(studio.pricePerHour * 2, selected?.id === studio.id, studio.type !== 'professionnel', themeAccent)}
            eventHandlers={{ click: () => onSelect(studio) }}
          >
            <Popup>
              <div className="min-w-[160px]">
                <p className="font-semibold text-sm">{studio.name}</p>
                <p className="text-xs text-gray-400">{studio.location}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="flex items-center gap-1 text-xs">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    {studio.rating.toFixed(1)}
                  </span>
                  <span className="text-xs font-semibold">{studio.pricePerHour * 2}€/2h</span>
                </div>
                <button
                  onClick={() => onViewDetails(studio.id)}
                  className="mt-2 w-full text-xs font-semibold rounded-md py-1.5 transition-colors bg-cover bg-center relative overflow-hidden"
                  style={
                    studio.imageUrl
                      ? { backgroundImage: `url(${studio.imageUrl})`, color: '#fff' }
                      : { background: themeAccent, color: '#07080f' }
                  }
                >
                  {/* Logo du studio en fond quand il en a défini un (page de
                      personnalisation) - voile sombre dégradé pour garder le
                      texte blanc lisible ; sinon on retombe sur la couleur du
                      thème comme avant. */}
                  {studio.imageUrl && (
                    <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />
                  )}
                  <span className="relative">Voir la fiche</span>
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </>
  );
}
