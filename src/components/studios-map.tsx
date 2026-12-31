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
}

// Couleur "home studio" alignée sur le reste de l'app (badge "Home" sur les
// cartes studio) plutôt qu'une couleur néon inventée pour cet écran.
const HOME_STUDIO_COLOR = '#f59e0b';
const FALLBACK_ACCENT = '#2952d9'; // thème "Bleu nuit" par défaut

// Lit la couleur d'accent du thème actif (--accent, posée par src/lib/theme.ts
// sur <html data-theme="...">) et se met à jour si l'utilisateur change de
// thème pendant qu'il a la carte ouverte - la carte suit le thème choisi au
// lieu d'imposer sa propre couleur, indépendante des 4 thèmes de l'app.
function useThemeAccent(): string {
  const [accent, setAccent] = useState(FALLBACK_ACCENT);

  useEffect(() => {
    const read = () => {
      const value = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      if (value) setAccent(value);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return accent;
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
  const themeAccent = useThemeAccent();

  return (
    <>
      {/* Look cyberpunk obtenu sur de vraies tuiles OpenStreetMap (gratuites,
          sans clé, sans quota caché) par filtre CSS plutôt qu'un fournisseur
          de tuiles sombres tiers - le filtre ne touche que le calque des
          tuiles (.leaflet-tile-pane), pas les marqueurs/popups qui gardent
          leurs propres couleurs explicites. hue-rotate(235deg) a été choisi
          pour que le vert des parcs/arbres tire vers le bleu clair plutôt
          que de rester vert ; une seule rotation de teinte s'applique à
          toute l'image, donc les routes (rouges à l'origine) en profitent
          aussi et virent à l'ambre plutôt resté rouge - c'est le même
          réglage qui gouverne les deux, impossible à dissocier avec un
          simple filtre CSS. */}
      <style>{`
        .studiolib-cyberpunk-map .leaflet-tile-pane {
          filter: invert(1) hue-rotate(235deg) saturate(2.4) brightness(0.72) contrast(1.15);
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
            Le rendu sombre/néon vient du filtre CSS ci-dessus, pas des tuiles
            elles-mêmes. */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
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
                  className="mt-2 w-full text-xs font-medium rounded-md py-1.5 transition-colors"
                  style={{ background: themeAccent, color: '#07080f' }}
                >
                  Voir la fiche
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </>
  );
}
