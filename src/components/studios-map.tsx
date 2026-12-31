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

// Lit le thème actif (data-theme, posé par src/lib/theme.ts) et sa couleur
// d'accent (--accent) pour les marqueurs/popups - la carte elle-même (tuiles)
// reste entièrement grise quel que soit le thème, seuls les marqueurs de
// prix et les popups gardent la couleur du thème pour rester repérables.
function useMapTheme(): { accent: string } {
  const [state, setState] = useState({ accent: FALLBACK_ACCENT });

  useEffect(() => {
    const read = () => {
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || FALLBACK_ACCENT;
      setState({ accent });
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

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

// Marqueur enrichi affiché quand un seul studio est visible dans le cadre de
// la carte (cf. SingleVisibleTracker) : logo du studio (défini sur sa page
// de personnalisation) en avatar rond, avec son nom au-dessus - remplace le
// simple prix, trop discret pour un unique résultat bien zoomé.
const SINGLE_MARKER_AVATAR = 60;
const SINGLE_MARKER_LABEL_H = 24;
const SINGLE_MARKER_GAP = 6;

function singleStudioIcon(studio: MapStudio, isHomeStudio: boolean, themeAccent: string) {
  const accent = isHomeStudio ? HOME_STUDIO_COLOR : themeAccent;
  const label = escapeHtml(`${studio.name} · ${studio.pricePerHour * 2}€/2h`);
  const width = Math.max(SINGLE_MARKER_AVATAR, Math.min(260, label.length * 6.5 + 28));
  const totalHeight = SINGLE_MARKER_LABEL_H + SINGLE_MARKER_GAP + SINGLE_MARKER_AVATAR;
  const pinSvg =
    `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${accent}" stroke-width="2">` +
    `<path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
  return L.divIcon({
    className: 'studiolib-map-single-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;gap:${SINGLE_MARKER_GAP}px;width:${width}px;">
        <div style="
          background:#07080f;color:#fff;font:600 11px 'Inter',system-ui,sans-serif;
          padding:3px 10px;border-radius:999px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
          max-width:${width + 60}px;box-shadow:0 2px 10px rgba(0,0,0,.6);border:1px solid ${accent};
        ">${label}</div>
        <div style="
          width:${SINGLE_MARKER_AVATAR}px;height:${SINGLE_MARKER_AVATAR}px;border-radius:50%;overflow:hidden;
          border:2px solid ${accent};box-shadow:0 0 14px ${accent}aa, 0 2px 12px rgba(0,0,0,.6);
          background:#07080f;display:flex;align-items:center;justify-content:center;
          ${studio.imageUrl ? `background-image:url('${studio.imageUrl}');background-size:cover;background-position:center;` : ''}
        ">${studio.imageUrl ? '' : pinSvg}</div>
      </div>
    `,
    iconSize: [width, totalHeight],
    iconAnchor: [width / 2, SINGLE_MARKER_LABEL_H + SINGLE_MARKER_GAP + SINGLE_MARKER_AVATAR / 2],
    popupAnchor: [0, -(SINGLE_MARKER_LABEL_H + SINGLE_MARKER_GAP + SINGLE_MARKER_AVATAR)],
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

// Surveille le cadre visible de la carte (zoom + déplacement) et signale
// l'identifiant du studio concerné quand il n'y en a plus qu'un seul dans le
// cadre - c'est lui qui recevra le marqueur enrichi (logo + nom) à la place
// du simple prix.
function SingleVisibleTracker({ studios, onChange }: { studios: MapStudio[]; onChange: (id: string | null) => void }) {
  const map = useMap();

  useEffect(() => {
    const check = () => {
      const bounds = map.getBounds();
      const visible = studios.filter((s) => bounds.contains([s.latitude, s.longitude]));
      onChange(visible.length === 1 ? visible[0].id : null);
    };
    check();
    map.on('moveend', check);
    return () => {
      map.off('moveend', check);
    };
  }, [studios, map, onChange]);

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
  const { accent: themeAccent } = useMapTheme();
  const [singleVisibleId, setSingleVisibleId] = useState<string | null>(null);

  return (
    <>
      {/* Look "photo aérienne de ville la nuit" sur de vraies tuiles
          OpenStreetMap (gratuites, sans clé, sans quota caché), obtenu en
          empilant 3 copies des mêmes tuiles dans des calques distincts,
          tous entièrement gris/blanc (aucune couleur nulle part sur la
          carte, quel que soit le thème) :

          1. Base (studiolib-tile-base) : grayscale pur, le fond (bâti,
             parcs, eau) tel quel.

          2. Routes (studiolib-tile-roads) : contraste poussé très fort pour
             ne garder que les pixels les plus clairs (les routes/libellés,
             la partie la plus lumineuse d'une tuile OSM inversée), mélangés
             en "screen" sur la base - le screen blend n'ajoute de la
             lumière QUE là où il y en a déjà, donc seules les routes
             s'éclaircissent, jamais le fond gris. La luminosité est animée
             en boucle (cf. @keyframes) pour un léger effet de pulsation.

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
        @keyframes studiolib-road-pulse {
          0%, 100% {
            filter: grayscale(1) invert(1) contrast(2.6) blur(2px) brightness(1.1);
          }
          50% {
            filter: grayscale(1) invert(1) contrast(2.6) blur(2px) brightness(1.35);
          }
        }
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-roads {
          mix-blend-mode: screen;
          opacity: 0.4;
          animation: studiolib-road-pulse 12s ease-in-out infinite;
        }
        .studiolib-cyberpunk-map .leaflet-layer.studiolib-tile-halo {
          filter: grayscale(1) invert(1) contrast(4.2) brightness(1.3) blur(9px);
          mix-blend-mode: screen;
          opacity: 0.28;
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
        <SingleVisibleTracker studios={studios} onChange={setSingleVisibleId} />
        {studios.map((studio) => (
          <Marker
            key={studio.id}
            position={[studio.latitude, studio.longitude]}
            icon={
              studio.id === singleVisibleId
                ? singleStudioIcon(studio, studio.type !== 'professionnel', themeAccent)
                : priceIcon(studio.pricePerHour * 2, selected?.id === studio.id, studio.type !== 'professionnel', themeAccent)
            }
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
