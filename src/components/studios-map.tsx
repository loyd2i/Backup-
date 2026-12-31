'use client';

import { useEffect } from 'react';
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

// Palette néon : cyan pour un studio pro, magenta pour un home studio -
// cohérent avec l'accent indigo du reste de l'app tout en assumant un vrai
// look cyberpunk sur cet écran précis (contraste fort, lueur, pas de gris plat).
const NEON_CYAN = '#22e5ff';
const NEON_MAGENTA = '#ff2fd6';

function priceIcon(price: number, selected: boolean, isHomeStudio: boolean) {
  const accent = isHomeStudio ? NEON_MAGENTA : NEON_CYAN;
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
  return (
    <>
      {/* Look cyberpunk obtenu sur de vraies tuiles OpenStreetMap (gratuites,
          sans clé, sans quota caché) par filtre CSS plutôt qu'un fournisseur
          de tuiles sombres tiers - le filtre ne touche que le calque des
          tuiles (.leaflet-tile-pane), pas les marqueurs/popups qui gardent
          leurs propres couleurs néon explicites. */}
      <style>{`
        .studiolib-cyberpunk-map .leaflet-tile-pane {
          filter: invert(1) hue-rotate(185deg) saturate(2.4) brightness(0.72) contrast(1.15);
        }
        .studiolib-cyberpunk-map::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 450;
          background: repeating-linear-gradient(
            0deg,
            rgba(34, 229, 255, 0.035) 0px,
            rgba(34, 229, 255, 0.035) 1px,
            transparent 1px,
            transparent 3px
          );
          mix-blend-mode: screen;
        }
        .studiolib-cyberpunk-map .leaflet-popup-content-wrapper {
          background: #07080f;
          color: #e6fbff;
          border: 1px solid ${NEON_CYAN};
          box-shadow: 0 0 14px ${NEON_CYAN}55;
          border-radius: 12px;
        }
        .studiolib-cyberpunk-map .leaflet-popup-tip {
          background: #07080f;
          border: 1px solid ${NEON_CYAN};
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
            icon={priceIcon(studio.pricePerHour * 2, selected?.id === studio.id, studio.type !== 'professionnel')}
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
                  style={{ background: NEON_CYAN, color: '#07080f' }}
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
