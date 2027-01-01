// Liste exhaustive de styles musicaux, organisée par famille, pour les
// sélecteurs de style (ex: publication d'un article Marketplace). Les tags
// enregistrés restent du texte libre (séparés par virgule) : cette liste ne
// fait que guider la saisie, elle ne contraint pas le champ en base.
export interface GenreCategory {
  category: string;
  genres: string[];
}

export const MUSIC_GENRES: GenreCategory[] = [
  {
    category: 'Hip-Hop / Rap',
    genres: ['Hip-Hop', 'Rap', 'Trap', 'Drill', 'Boom Bap', 'Cloud Rap', 'Lo-fi Hip-Hop', 'Grime', 'Phonk', 'Old School'],
  },
  {
    category: 'Électronique',
    genres: ['Électronique', 'House', 'Deep House', 'Tech House', 'Techno', 'Trance', 'Dubstep', 'Drum and Bass', 'Électro', 'Électronica', 'EDM', 'Ambient', 'Synthwave', 'Future Bass', 'UK Garage', 'Hardstyle', 'Breakbeat', 'Downtempo'],
  },
  {
    category: 'R&B / Soul / Funk',
    genres: ['R&B', 'Soul', 'Funk', 'Neo Soul', 'Disco'],
  },
  {
    category: 'Rock / Metal',
    genres: ['Rock', "Rock'n'roll", 'Rock progressif', 'Rock psychédélique', 'Punk', 'Metal', 'Grunge', 'Indie Rock', 'Hard Rock'],
  },
  {
    category: 'Pop / Variété',
    genres: ['Pop', 'Variété française', 'Chanson française', 'Synth-pop', 'K-pop'],
  },
  {
    category: 'World / Afro / Latino',
    genres: ['Afrobeat', 'Afro Trap', 'Amapiano', 'Reggae', 'Dancehall', 'Reggaeton', 'Dembow', 'Salsa', 'Latino', 'Musique latino-américaine', 'Musique orientale', 'Musique africaine', 'Musique asiatique', 'Musique carnatique', 'Bollywood', 'Flamenco', 'Ska'],
  },
  {
    category: 'Jazz / Blues',
    genres: ['Jazz', 'Blues', 'Swing', 'Bluegrass'],
  },
  {
    category: 'Classique',
    genres: ['Classique', 'Opéra', 'Musique de chambre'],
  },
  {
    category: 'Country / Folk',
    genres: ['Country', 'Folk'],
  },
  {
    category: 'Gospel / Religieux',
    genres: ['Gospel', 'Musique chrétienne'],
  },
  {
    category: 'Autres',
    genres: ['Bande originale', 'Musique de jeu vidéo', 'Comptine', 'New Age', 'Musique indépendante'],
  },
];

export const ALL_MUSIC_GENRES: string[] = MUSIC_GENRES.flatMap((c) => c.genres);
