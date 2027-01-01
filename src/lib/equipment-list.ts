// Liste d'équipement et de logiciels de studio, organisée par famille, pour
// le sélecteur de matériel (fiche studio). Les tags enregistrés restent du
// texte libre (séparés par virgule) : cette liste ne fait que guider la
// saisie, elle ne contraint pas le champ Studio.equipment en base.
export interface EquipmentInfo {
  name: string;
  emoji: string;
  description: string;
}

export interface EquipmentCategory {
  category: string;
  items: EquipmentInfo[];
}

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  {
    category: 'Logiciels (DAW)',
    items: [
      { name: 'Pro Tools', emoji: '🎚️', description: 'Référence historique du mixage et du montage audio professionnel.' },
      { name: 'Logic Pro', emoji: '🍏', description: 'DAW Apple complet, très utilisé en home studio et en composition.' },
      { name: 'Ableton Live', emoji: '🎛️', description: 'Pensé pour la MAO en temps réel et la scène live électronique.' },
      { name: 'FL Studio', emoji: '🎹', description: 'Très populaire en production hip-hop/trap grâce à son piano roll.' },
      { name: 'Cubase', emoji: '🎼', description: 'DAW historique de Steinberg, solide en MIDI et en partition.' },
      { name: 'Studio One', emoji: '🌀', description: 'Interface moderne et fluide, drag and drop poussé.' },
      { name: 'Reason', emoji: '🧪', description: 'Rack virtuel modulaire, pensé pour le sound design.' },
      { name: 'Bitwig Studio', emoji: '🧬', description: 'DAW modulaire orienté performance live et modulation.' },
      { name: 'Reaper', emoji: '🪶', description: 'Léger, personnalisable et économique, très apprécié en post-prod.' },
      { name: 'GarageBand', emoji: '🎧', description: "DAW gratuit d'Apple, idéal pour débuter." },
    ],
  },
  {
    category: 'Microphones',
    items: [
      { name: 'Neumann', emoji: '🎙️', description: 'Micros à condensateur haut de gamme, référence studio allemande.' },
      { name: 'AKG', emoji: '🎙️', description: 'Marque autrichienne historique, micros polyvalents voix et instruments.' },
      { name: 'Rode', emoji: '🎙️', description: 'Micros australiens au bon rapport qualité/prix, très répandus.' },
      { name: 'Shure', emoji: '🎙️', description: 'Référence du micro dynamique, notamment le SM57/SM58.' },
      { name: 'Audio-Technica', emoji: '🎙️', description: 'Large gamme de micros fiables, du home studio au pro.' },
      { name: 'Sennheiser', emoji: '🎙️', description: 'Fabricant allemand réputé, micros et casques professionnels.' },
    ],
  },
  {
    category: 'Préamplis / Consoles',
    items: [
      { name: 'SSL', emoji: '🎚️', description: 'Consoles et préamplis emblématiques du son pop/rock britannique.' },
      { name: 'API', emoji: '🎚️', description: 'Préamplis américains au grain caractéristique, très demandés.' },
      { name: 'Neve', emoji: '🎚️', description: 'Consoles et préamplis légendaires, chaleur analogique recherchée.' },
      { name: 'Universal Audio', emoji: '🎚️', description: 'Préamplis et émulations de matériel analogique vintage.' },
    ],
  },
  {
    category: 'Monitoring / Enceintes',
    items: [
      { name: 'Genelec', emoji: '🔊', description: 'Enceintes de monitoring finlandaises, précision reconnue en studio.' },
      { name: 'Yamaha', emoji: '🔊', description: 'NS-10 notamment, référence historique du monitoring proche.' },
      { name: 'KRK', emoji: '🔊', description: 'Enceintes jaunes emblématiques, répandues en home studio.' },
      { name: 'Adam Audio', emoji: '🔊', description: 'Enceintes allemandes au tweeter ruban, très précises.' },
    ],
  },
  {
    category: 'Interfaces audio',
    items: [
      { name: 'Focusrite', emoji: '🔌', description: 'Interfaces audio grand public à pro, la Scarlett en référence home studio.' },
      { name: 'RME', emoji: '🔌', description: 'Interfaces audio reconnues pour leur fiabilité et leur latence minimale.' },
      { name: 'Apogee', emoji: '🔌', description: 'Interfaces haut de gamme, très utilisées avec Logic Pro et Mac.' },
    ],
  },
  {
    category: 'Outboard / Effets',
    items: [
      { name: 'Distressor', emoji: '🎛️', description: 'Compresseur analogique polyvalent, du son propre au très écrasé.' },
      { name: '1176', emoji: '🎛️', description: 'Compresseur FET ultra rapide, standard du studio depuis les années 60.' },
      { name: 'LA-2A', emoji: '🎛️', description: 'Compresseur à lampe doux et musical, référence sur la voix.' },
    ],
  },
  {
    category: 'Instruments',
    items: [
      { name: 'Piano', emoji: '🎹', description: 'Piano acoustique ou numérique disponible en studio.' },
      { name: 'Batterie acoustique', emoji: '🥁', description: 'Kit de batterie complet pour un enregistrement live.' },
      { name: 'Synthétiseurs', emoji: '🎹', description: 'Synthés analogiques ou numériques disponibles sur place.' },
      { name: 'Guitares', emoji: '🎸', description: 'Guitares électriques/acoustiques et amplis disponibles en studio.' },
      { name: 'Basse', emoji: '🎸', description: 'Basse électrique et ampli disponibles en studio.' },
    ],
  },
  {
    category: 'Casques',
    items: [
      { name: 'Beyerdynamic', emoji: '🎧', description: 'Casques de studio fermés, référence pour le monitoring au casque.' },
      { name: 'Sony', emoji: '🎧', description: 'MDR-7506 notamment, casque de monitoring très répandu.' },
    ],
  },
];

export const ALL_EQUIPMENT: string[] = EQUIPMENT_CATEGORIES.flatMap((c) => c.items.map((i) => i.name));
