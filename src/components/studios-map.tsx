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
      {/* Look "photo aérienne de ville la nuit" sur de vraies tuiles
          OpenStreetMap (gratuites, sans clé, sans quota caché), obtenu en
          empilant 3 copies des mêmes tuiles dans des calques distincts :

          1. Base (studiolib-tile-base) : grayscale pur, aucune couleur -
             le fond (bâti, parcs, eau) reste gris pour tous les thèmes,
             comme demandé, seules les routes seront colorées.

          2. Routes (studiolib-tile-roads) : contraste poussé très fort pour
             ne garder que les pixels les plus clairs (les routes/libellés,
             la partie la plus lumineuse d'une tuile OSM inversée), teintés
             via sepia()+hue-rotate() puis mélangés en "screen" sur la base
             - le screen blend n'ajoute de la lumière QUE là où il y en a
             déjà, donc seules les routes se colorent, jamais le fond gris.
             hue-rotate() et brightness() sont animés en boucle (cf.
             @keyframes) pour un effet de flux/pulsation façon "sang dans
             les veines" ou éclair d'orage qui parcourt les rues.

          3. Halo de lumière (studiolib-tile-halo) : même principe que 2
             mais avec un flou bien plus large et statique. Une zone dense
             en routes (centre-ville) accumule beaucoup de pixels clairs
             proches les uns des autres, qui une fois floutés à ce rayon se
             CHEVAUCHENT et s'additionnent en une large tache lumineuse -
             exactement l'effet d'une vraie photo satellite de nuit (les
             grandes villes rayonnent, une route isolée en zone peu peuplée
             ne produit presque pas de halo). Aucune donnée de population
             n'est nécessaire : la densité du halo vient directement de la
             densité réelle du réseau routier dessiné par OpenStreetMap. */}
      <style>{`
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-base {
          filter: grayscale(1) invert(1) brightness(0.8) contrast(1.2);
        }
        /* Seule la pulsation des routes porte la couleur du thème - tout le
           reste (base, halo, points) reste gris/blanc. L'amplitude de la
           rotation de teinte est volontairement faible (+-8deg autour de la
           teinte du thème, au lieu de +-25 avant) pour une transition subtile
           entre deux couleurs proches plutôt qu'un contraste marqué, et le
           cycle est beaucoup plus lent (12s au lieu de 4.5s). */
        @keyframes studiolib-road-pulse {
          0%, 100% {
            filter: grayscale(1) invert(1) sepia(1) saturate(4) hue-rotate(${tileHueRotate - 8}deg) contrast(2.6) blur(2px) brightness(1.1);
          }
          50% {
            filter: grayscale(1) invert(1) sepia(1) saturate(4) hue-rotate(${tileHueRotate + 8}deg) contrast(2.6) blur(2px) brightness(1.35);
          }
        }
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-roads {
          mix-blend-mode: screen;
          opacity: 0.4;
          animation: studiolib-road-pulse 12s ease-in-out infinite;
        }
        /* Halo de densité désormais sans sepia/hue-rotate : c'est un pur
           renforcement de luminosité (gris/blanc), pas une couleur - seule
           la pulsation des routes ci-dessus reste colorée. */
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-halo {
          filter: grayscale(1) invert(1) contrast(4.2) brightness(1.3) blur(9px);
          mix-blend-mode: screen;
          opacity: 0.28;
        }
        /* Petits points lumineux dispersés (façon fenêtres éclairées /
           lampadaires sur les bâtiments), en blanc pur (plus de teinte) et
           plus marqués qu'avant : 3 grilles de points à périodes différentes
           superposées pour éviter un motif de grille trop régulier/visible.
           En mode "screen", un point ajoute de la lumière partout, mais ça
           ne se VOIT vraiment que sur fond sombre/gris (les bâtiments, entre
           les rues déjà très lumineuses) - sur une route déjà saturée de
           lumière, le point se fond dedans. */
        .studiolib-cyberpunk-map .studiolib-map-sparkle {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 440;
          background-image:
            radial-gradient(circle, #fff 0, #fff 1.5px, transparent 2.2px),
            radial-gradient(circle, #fff 0, #fff 1.5px, transparent 2.2px),
            radial-gradient(circle, #fff 0, #fff 1.5px, transparent 2.2px);
          background-size: 43px 39px, 71px 61px, 31px 83px;
          background-position: 6px 4px, 24px 33px, 12px 52px;
          mix-blend-mode: screen;
          opacity: 1;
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
        <div className="studiolib-map-sparkle" />
        {/* Tuiles OpenStreetMap standard : gratuites, sans clé API, aucune
            limite d'usage inattendue - contrairement à certains fonds sombres
            "gratuits" qui exigent en réalité une clé passé un faible quota.
            Le rendu vient des filtres CSS ci-dessus, pas des tuiles
            elles-mêmes. Les mêmes tuiles sont chargées trois fois (base +
            routes + halo, cf. commentaire plus haut) - coût réseau triplé
            mais tuiles légères et mises en cache par le navigateur après le
            premier chargement. */}
        <TileLayer
          className="studiolib-tile-base"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <TileLayer className="studiolib-tile-halo" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <TileLayer className="studiolib-tile-roads" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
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
