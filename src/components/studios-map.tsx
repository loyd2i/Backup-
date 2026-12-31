'use client';

import { useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  MapLibreMap,
  Marker,
  Popup,
  NavigationControl,
  AttributionControl,
  LngLatBounds,
  setWorkerUrl,
  type ExpressionSpecification,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Star } from 'lucide-react';
import { getStudioTypeInfo } from '@/lib/studio-types';

// MapLibre charge son propre "worker" (traitement des tuiles) via
// import.meta.url, ce qui ne se résout pas correctement une fois passé par
// le bundler Turbopack de Next.js (erreur "Worker failed to load" en
// pratique) - on lui fournit donc explicitement une copie statique du
// bundle de ce worker, servie telle quelle depuis /public. À resynchroniser
// (cp node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs public/vendor/)
// si la version de maplibre-gl change.
if (typeof window !== 'undefined') {
  setWorkerUrl('/vendor/maplibre-gl-worker.mjs');
}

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

const FALLBACK_ACCENT = '#2952d9'; // thème "Bleu nuit" par défaut

// Couleur du point sur la carte pour un type de studio donné : "Pro" suit le
// thème actif de l'app (cohérent avec la légende), les autres types gardent
// chacun leur couleur propre (alignée sur leurs badges ailleurs dans l'app).
function markerColorFor(type: string, themeAccent: string): string {
  return type === 'professionnel' ? themeAccent : getStudioTypeInfo(type).color;
}

// Style vectoriel OpenFreeMap (gratuit, sans clé API, hébergé par le projet
// OpenFreeMap sur des données OpenStreetMap) - contrairement aux tuiles
// raster utilisées avant, un style vectoriel permet de choisir calque par
// calque ce qui s'affiche (voir applyNightGrayStyle ci-dessous), ce qu'un
// simple filtre CSS sur une image ne permet pas.
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

const MINOR_ROAD_COLOR = '#e8e8e8';

// Éclaircit une couleur hex en la mélangeant avec du blanc (mix linéaire par
// canal) - utilisé pour dériver la couleur des nationales/primaires à partir
// de l'accent du thème, sans dépendre d'une seconde couleur à maintenir.
function lightenHex(hex: string, amount: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const mix = (shift: number) => {
    const c = (n >> shift) & 255;
    return Math.round(c + (255 - c) * amount);
  };
  return `#${[mix(16), mix(8), mix(0)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

// Recolore le style en gris neutre uniforme (aucune teinte, R=G=B partout)
// et ne garde en net relief que le réseau routier (routes en clair sur fond
// sombre) - puis restreint les icônes de point d'intérêt à seulement les
// snacks/restaurants, les hôtels et les arrêts de transport routier (bus),
// et masque tout le reste (il n'y a de toute façon pas de calque "numéro de
// rue" dans ce style, contrairement au rendu raster OSM standard utilisé
// avant - confirmé en inspectant le style : aucune des demandes de masquage
// de numéros n'est donc même nécessaire ici).
function applyNightGrayStyle(map: MapLibreMap) {
  const style = map.getStyle();
  if (!style?.layers) return;

  for (const layer of style.layers) {
    const id = layer.id;
    const sourceLayer = 'source-layer' in layer ? layer['source-layer'] : undefined;

    if (layer.type === 'background') {
      map.setPaintProperty(id, 'background-color', '#0c0c0c');
      continue;
    }
    if (layer.type === 'raster') {
      // "natural_earth" : fond du monde décoratif et coloré visible aux très
      // faibles zooms uniquement - inutile pour un repérage de studios.
      map.setLayoutProperty(id, 'visibility', 'none');
      continue;
    }
    if (layer.type === 'fill-extrusion') {
      map.setPaintProperty(id, 'fill-extrusion-color', '#262626');
      continue;
    }
    if (layer.type === 'fill') {
      const color = sourceLayer === 'building' ? '#262626' : sourceLayer === 'water' ? '#202020' : '#161616';
      map.setPaintProperty(id, 'fill-color', color);
      continue;
    }
    if (layer.type === 'line') {
      if (id.includes('_casing')) {
        map.setPaintProperty(id, 'line-color', '#242424');
      } else if (sourceLayer === 'transportation') {
        // Couleur de base neutre - les grands axes (autoroutes, nationales)
        // sont ensuite recolorés aux couleurs du thème Studiolib par
        // applyThemeRoadColors (voir plus bas), rejouée à chaque changement
        // de thème.
        map.setPaintProperty(id, 'line-color', MINOR_ROAD_COLOR);
      } else if (sourceLayer === 'waterway') {
        map.setPaintProperty(id, 'line-color', '#303030');
      } else {
        // boundary, park_outline, etc.
        map.setPaintProperty(id, 'line-color', '#333333');
      }
      continue;
    }
    if (layer.type === 'symbol' && layer.layout && 'text-field' in layer.layout) {
      map.setPaintProperty(id, 'text-color', '#f2f2f2');
      map.setPaintProperty(id, 'text-halo-color', '#050505');
      map.setPaintProperty(id, 'text-halo-width', 1.2);
    }
  }

  // Ne garde que snacks/restaurants et hôtels parmi les points d'intérêt.
  const poiClassFilter: ExpressionSpecification = ['match', ['get', 'class'], ['fast_food', 'restaurant', 'lodging'], true, false];
  for (const id of ['poi_r1', 'poi_r7', 'poi_r20']) {
    if (!style.layers.some((l) => l.id === id)) continue;
    const existing = map.getFilter(id);
    map.setFilter(id, existing ? (['all', existing, poiClassFilter] as unknown as ExpressionSpecification) : poiClassFilter);
  }
  // Transport "routier" uniquement (bus), pas rail/aérien.
  if (style.layers.some((l) => l.id === 'poi_transit')) {
    map.setFilter('poi_transit', ['==', ['get', 'class'], 'bus']);
  }

  // Halo lumineux sous les routes principales, façon "ville vue de nuit" -
  // une copie plus large et floutée de la route, insérée juste en dessous
  // des routes nettes (recrée l'effet obtenu avant avec les tuiles raster,
  // où le flou s'accumulait davantage dans les zones denses).
  const firstRoadLine = style.layers.find((l) => l.type === 'line' && 'source-layer' in l && l['source-layer'] === 'transportation');
  if (firstRoadLine && !map.getLayer('studiolib-road-glow')) {
    map.addLayer(
      {
        id: 'studiolib-road-glow',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor'], true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          // Couleur initiale neutre - recolorée aux couleurs du thème par
          // applyThemeRoadColors juste après (voir plus bas).
          'line-color': MINOR_ROAD_COLOR,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2, 17, 11],
          'line-blur': 6,
          'line-opacity': 0.3,
        },
      },
      firstRoadLine.id
    );
  }
}

// Colore les grands axes (autoroutes, nationales) - et leur halo - aux
// couleurs de la marque Studiolib : l'accent du thème actif pour les
// autoroutes, une teinte plus claire du même accent pour les nationales.
// Rejouée à chaque changement de thème (cf. l'effet dédié dans le composant)
// pour que la carte suive le thème choisi, sans jamais rester sur une
// couleur de carte routière générique.
function applyThemeRoadColors(map: MapLibreMap, accent: string) {
  const style = map.getStyle();
  if (!style?.layers) return;
  const trunkColor = lightenHex(accent, 0.35);

  for (const layer of style.layers) {
    if (layer.type !== 'line' || !('source-layer' in layer) || layer['source-layer'] !== 'transportation') continue;
    if (layer.id.includes('motorway') && !layer.id.includes('_casing')) {
      map.setPaintProperty(layer.id, 'line-color', accent);
    } else if (layer.id.includes('trunk_primary') && !layer.id.includes('_casing')) {
      map.setPaintProperty(layer.id, 'line-color', trunkColor);
    }
  }

  if (map.getLayer('studiolib-road-glow')) {
    map.setPaintProperty('studiolib-road-glow', 'line-color', [
      'match',
      ['get', 'class'],
      'motorway',
      accent,
      ['trunk', 'primary'],
      trunkColor,
      MINOR_ROAD_COLOR,
    ]);
  }
}

// Fait "respirer" le halo lumineux des routes (effet néon cyberpunk, comme
// sur les anciennes tuiles raster) - boucle d'animation légère tant que la
// carte existe ; on renvoie une fonction d'arrêt à appeler au démontage.
function startRoadGlowPulse(map: MapLibreMap): () => void {
  let frameId: number;
  const start = performance.now();
  const animate = (now: number) => {
    const phase = ((now - start) / 12000) % 1;
    const wave = (Math.sin(phase * Math.PI * 2) + 1) / 2;
    if (map.getLayer('studiolib-road-glow')) {
      map.setPaintProperty('studiolib-road-glow', 'line-opacity', 0.2 + wave * 0.28);
    }
    frameId = requestAnimationFrame(animate);
  };
  frameId = requestAnimationFrame(animate);
  return () => cancelAnimationFrame(frameId);
}

// Lit le thème actif (data-theme, posé par src/lib/theme.ts) et sa couleur
// d'accent (--accent) pour les marqueurs/popups - la carte elle-même (fond,
// bâti, routes) reste entièrement grise quel que soit le thème, seuls les
// marqueurs de prix et les popups gardent la couleur du thème pour rester
// repérables.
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

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function priceMarkerHtml(price: number, selected: boolean, accent: string): string {
  const bg = selected ? accent : '#07080f';
  const textColor = selected ? '#07080f' : accent;
  const width = 44 + String(price).length * 8;
  return `<div style="
    width:${width}px;height:28px;
    background:${bg};border:1.5px solid ${accent};color:${textColor};
    display:flex;align-items:center;justify-content:center;
    border-radius:999px;font:700 12px 'Inter',system-ui,sans-serif;letter-spacing:.02em;
    white-space:nowrap;
    box-shadow:0 0 8px ${accent}, 0 0 18px ${accent}66, 0 2px 10px rgba(0,0,0,0.6);
    transform:scale(${selected ? 1.15 : 1});transition:transform .15s ease;
  ">${price}€</div>`;
}

// Marqueur enrichi affiché quand un seul studio est visible dans le cadre de
// la carte (cf. effet "moveend" plus bas) : logo du studio (défini sur sa
// page de personnalisation) en avatar rond, avec son nom au-dessus -
// remplace le simple prix, trop discret pour un unique résultat bien zoomé.
const SINGLE_MARKER_AVATAR = 60;
const SINGLE_MARKER_GAP = 6;

function singleStudioMarkerHtml(studio: MapStudio, accent: string): string {
  const label = escapeHtml(`${studio.name} · ${studio.pricePerHour * 2}€/2h`);
  const width = Math.max(SINGLE_MARKER_AVATAR, Math.min(260, label.length * 6.5 + 28));
  const pinSvg =
    `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${accent}" stroke-width="2">` +
    `<path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
  return `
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
  `;
}

function PopupCard({ studio, onViewDetails }: { studio: MapStudio; onViewDetails: (studioId: string) => void }) {
  return (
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
        style={studio.imageUrl ? { backgroundImage: `url(${studio.imageUrl})`, color: '#fff' } : undefined}
      >
        {/* Logo du studio en fond quand il en a défini un (page de
            personnalisation) - voile sombre dégradé pour garder le texte
            blanc lisible ; sinon on retombe sur la couleur du thème via la
            classe ci-dessous. */}
        {studio.imageUrl && <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/10" />}
        <span className="relative studiolib-popup-btn-label">Voir la fiche</span>
      </button>
    </div>
  );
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
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Map<string, { marker: Marker; popupRoot: Root; element: HTMLDivElement }>>(new Map());
  const [mapReady, setMapReady] = useState(false);
  const [singleVisibleId, setSingleVisibleId] = useState<string | null>(null);

  // Toujours la dernière version des callbacks, lus depuis des gestionnaires
  // DOM natifs attachés une seule fois (cf. effet de montage des marqueurs
  // plus bas) - évite de capter une fermeture obsolète sans avoir à recréer
  // le marqueur (et sa popup React) à chaque re-rendu du parent.
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onViewDetailsRef = useRef(onViewDetails);
  onViewDetailsRef.current = onViewDetails;

  // Initialise la carte une seule fois.
  useEffect(() => {
    if (!containerRef.current) return;
    const map = new MapLibreMap({
      container: containerRef.current,
      style: STYLE_URL,
      center: [center.lng, center.lat],
      zoom: 12,
      // Caméra légèrement inclinée : sans ça, le relief 3D des bâtiments
      // (calque "building-3d" du style) est invisible vu droit du dessus.
      pitch: 45,
      attributionControl: false,
    });
    map.addControl(new NavigationControl({ showCompass: false, visualizePitch: true }), 'top-left');
    map.addControl(
      new AttributionControl({ compact: true, customAttribution: '© OpenStreetMap contributors, © OpenFreeMap' }),
      'bottom-right'
    );
    let stopPulse: () => void = () => {};
    map.on('load', () => {
      applyNightGrayStyle(map);
      stopPulse = startRoadGlowPulse(map);
      setMapReady(true);
    });
    mapRef.current = map;

    return () => {
      stopPulse();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recolore les grands axes aux couleurs du thème actif - rejoué à chaque
  // changement de thème dans les réglages.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    applyThemeRoadColors(map, themeAccent);
  }, [themeAccent, mapReady]);

  // Centre/ajuste la vue sur l'ensemble des studios visibles.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || studios.length === 0) return;
    if (studios.length === 1) {
      map.setCenter([studios[0].longitude, studios[0].latitude]);
      map.setZoom(13);
      return;
    }
    const lngs = studios.map((s) => s.longitude);
    const lats = studios.map((s) => s.latitude);
    const bounds = new LngLatBounds([Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]);
    map.fitBounds(bounds, { padding: 48, maxZoom: 14, duration: 0 });
  }, [studios, mapReady]);

  // Recentre la carte sur le studio sélectionné depuis la liste, façon Airbnb.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selected) return;
    map.flyTo({ center: [selected.longitude, selected.latitude], zoom: Math.max(map.getZoom(), 13), duration: 600 });
  }, [selected, mapReady]);

  // Surveille le cadre visible de la carte (zoom + déplacement) et signale
  // l'identifiant du studio concerné quand il n'y en a plus qu'un seul dans
  // le cadre - c'est lui qui reçoit le marqueur enrichi (logo + nom).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const check = () => {
      const bounds = map.getBounds();
      const visible = studios.filter((s) => bounds.contains([s.longitude, s.latitude]));
      setSingleVisibleId(visible.length === 1 ? visible[0].id : null);
    };
    check();
    map.on('moveend', check);
    return () => {
      map.off('moveend', check);
    };
  }, [studios, mapReady]);

  // (Re)crée les marqueurs à chaque changement pertinent - la liste de
  // studios reste courte (quelques dizaines au plus), inutile de diffuser
  // une logique de diff fine ici.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    studios.forEach((studio) => {
      if (markersRef.current.has(studio.id)) return;

      const element = document.createElement('div');
      element.style.cursor = 'pointer';
      const markerColor = markerColorFor(studio.type, themeAccent);
      element.innerHTML =
        studio.id === singleVisibleId
          ? singleStudioMarkerHtml(studio, markerColor)
          : priceMarkerHtml(studio.pricePerHour * 2, selected?.id === studio.id, markerColor);
      element.addEventListener('click', () => onSelectRef.current(studio));

      const popupContainer = document.createElement('div');
      const popupRoot = createRoot(popupContainer);
      popupRoot.render(<PopupCard studio={studio} onViewDetails={(id) => onViewDetailsRef.current(id)} />);
      const popup = new Popup({ offset: 20, closeButton: true, className: 'studiolib-map-popup' }).setDOMContent(popupContainer);

      const marker = new Marker({ element }).setLngLat([studio.longitude, studio.latitude]).setPopup(popup).addTo(map);
      markersRef.current.set(studio.id, { marker, popupRoot, element });
    });

    // Retire les marqueurs des studios qui ont disparu de la liste. Le
    // démontage de la popup React est différé d'un tick : le retirer
    // pendant qu'un rendu React est déjà en cours (ex. un clic sur un
    // marqueur qui vient de changer l'état "sélectionné" du parent)
    // déclenche une erreur de concurrence ("Attempted to synchronously
    // unmount a root while React was already rendering").
    const currentIds = new Set(studios.map((s) => s.id));
    markersRef.current.forEach((entry, id) => {
      if (!currentIds.has(id)) {
        entry.marker.remove();
        setTimeout(() => entry.popupRoot.unmount(), 0);
        markersRef.current.delete(id);
      }
    });

    return () => {
      markersRef.current.forEach((entry) => {
        entry.marker.remove();
        setTimeout(() => entry.popupRoot.unmount(), 0);
      });
      markersRef.current.clear();
    };
  }, [studios, mapReady]);

  // Met à jour le visuel des marqueurs existants (prix/sélection/thème/
  // marqueur enrichi quand un seul studio est visible) sans jamais recréer
  // le Marker ni sa popup - seul le contenu HTML change.
  useEffect(() => {
    studios.forEach((studio) => {
      const entry = markersRef.current.get(studio.id);
      if (!entry) return;
      const markerColor = markerColorFor(studio.type, themeAccent);
      const isSelected = selected?.id === studio.id;
      const isSingleVisible = studio.id === singleVisibleId;
      entry.element.innerHTML = isSingleVisible
        ? singleStudioMarkerHtml(studio, markerColor)
        : priceMarkerHtml(studio.pricePerHour * 2, isSelected, markerColor);
    });
  }, [studios, selected, singleVisibleId, themeAccent]);

  return (
    <>
      <style>{`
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
        .studiolib-map-popup .maplibregl-popup-content {
          background: #07080f;
          color: #e6fbff;
          border: 1px solid ${themeAccent};
          box-shadow: 0 0 14px ${themeAccent}55;
          border-radius: 12px;
          padding: 10px 12px;
        }
        .studiolib-map-popup .maplibregl-popup-tip {
          border-top-color: #07080f;
        }
        .studiolib-map-popup .studiolib-popup-btn-label {
          color: inherit;
        }
        .studiolib-map-popup button {
          background: ${themeAccent};
          color: #07080f;
        }
      `}</style>
      <div ref={containerRef} className="studiolib-cyberpunk-map" style={{ height: '100%', width: '100%', background: '#0c0c0c', position: 'relative' }} />
    </>
  );
}
