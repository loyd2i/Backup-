// Liste exhaustive de styles musicaux, organisée par famille, pour les
// sélecteurs de style (ex: publication d'un article Marketplace). Les tags
// enregistrés restent du texte libre (séparés par virgule) : cette liste ne
// fait que guider la saisie, elle ne contraint pas le champ en base.
export interface GenreInfo {
  name: string;
  emoji: string;
  description: string;
}

export interface GenreCategory {
  category: string;
  genres: GenreInfo[];
}

export const MUSIC_GENRES: GenreCategory[] = [
  {
    category: 'Hip-Hop / Rap',
    genres: [
      { name: 'Hip-Hop', emoji: '🎤', description: 'Culture née dans le Bronx dans les années 70, entre rap, DJing et breakdance.' },
      { name: 'Rap', emoji: '🎙️', description: 'Parlé rythmé sur une instrumentale, au cœur du hip-hop.' },
      { name: 'Trap', emoji: '🔥', description: 'Basses 808 saturées et hi-hats roulés, né dans le Sud des États-Unis.' },
      { name: 'Drill', emoji: '🥶', description: 'Rap sombre et menaçant, percussions syncopées, né à Chicago puis Londres.' },
      { name: 'Boom Bap', emoji: '🥁', description: 'Rap old school new-yorkais, batterie sèche et samples de jazz/funk.' },
      { name: 'Cloud Rap', emoji: '☁️', description: 'Rap planant et atmosphérique, voix noyées dans la réverbération.' },
      { name: 'Lo-fi Hip-Hop', emoji: '📻', description: 'Instrumentales chaleureuses et grain vintage, pour étudier ou se détendre.' },
      { name: 'Grime', emoji: '⚡', description: 'Rap rapide et agressif né à Londres, héritier de la jungle et du garage.' },
      { name: 'Phonk', emoji: '👹', description: 'Samples memphis ralentis, basses distordues et ambiance crue.' },
      { name: 'Old School', emoji: '📼', description: 'Premiers styles hip-hop des années 80-90, samples et scratchs.' },
    ],
  },
  {
    category: 'Électronique',
    genres: [
      { name: 'Électronique', emoji: '🎛️', description: 'Musique produite avec des synthétiseurs et machines, sans instruments acoustiques.' },
      { name: 'House', emoji: '🏠', description: 'Née à Chicago, boîte à rythmes 4/4 et basses groovy pour la piste de danse.' },
      { name: 'Deep House', emoji: '🌊', description: 'House plus lente et atmosphérique, basses profondes et ambiance chaleureuse.' },
      { name: 'Tech House', emoji: '🔧', description: 'Croisement entre house et techno, groove minimal et percussif.' },
      { name: 'Techno', emoji: '🤖', description: 'Née à Détroit, rythmique mécanique et répétitive, orientée club.' },
      { name: 'Trance', emoji: '🌀', description: 'Mélodies hypnotiques et montées en intensité, culture rave des années 90.' },
      { name: 'Dubstep', emoji: '💥', description: "Basses lourdes et 'wobble', rythme à demi-tempo, né à Londres." },
      { name: 'Drum and Bass', emoji: '🏃', description: 'Tempo rapide (160-180 BPM), basses profondes et breaks de batterie.' },
      { name: 'Électro', emoji: '🕹️', description: 'Sonorités synthétiques et robotiques, héritière de Kraftwerk.' },
      { name: 'Électronica', emoji: '🎧', description: "Électronique expérimentale, pensée pour l'écoute plutôt que la danse." },
      { name: 'EDM', emoji: '🎉', description: 'Électronique grand public et festive, pensée pour les festivals.' },
      { name: 'Ambient', emoji: '🌫️', description: "Textures sonores planantes, sans rythme marqué, pour l'immersion." },
      { name: 'Synthwave', emoji: '🌆', description: 'Sonorités synthétiques rétro-futuristes inspirées des années 80.' },
      { name: 'Future Bass', emoji: '🌈', description: 'Basses chantantes et accords saturés, esthétique colorée et mélodique.' },
      { name: 'UK Garage', emoji: '🇬🇧', description: "Groove syncopé et rythmique 'shuffle', né dans les clubs londoniens." },
      { name: 'Hardstyle', emoji: '💪', description: 'Kick distordu et énergie maximale, variante dure de la hardcore.' },
      { name: 'Breakbeat', emoji: '🔨', description: 'Rythmique syncopée issue de breaks de batterie samplés.' },
      { name: 'Downtempo', emoji: '🌙', description: 'Électronique lente et relaxante, idéale en fin de soirée.' },
    ],
  },
  {
    category: 'R&B / Soul / Funk',
    genres: [
      { name: 'R&B', emoji: '💫', description: 'Voix chaloupées et grooves soul, héritier du rhythm and blues.' },
      { name: 'Soul', emoji: '🙏', description: 'Chant habité et émotion brute, né dans les églises et clubs afro-américains.' },
      { name: 'Funk', emoji: '🕺', description: 'Groove basse/batterie syncopé, rendu célèbre par James Brown.' },
      { name: 'Neo Soul', emoji: '🌹', description: 'Soul moderne, harmonies jazz et production plus organique.' },
      { name: 'Disco', emoji: '🪩', description: 'Groove dansant des années 70, boîte à rythmes et cordes opulentes.' },
    ],
  },
  {
    category: 'Rock / Metal',
    genres: [
      { name: 'Rock', emoji: '🎸', description: 'Guitares, basse et batterie, né dans les années 50-60.' },
      { name: "Rock'n'roll", emoji: '🕺', description: 'Ancêtre énergique du rock, riffs simples et rythme entraînant.' },
      { name: 'Rock progressif', emoji: '🎹', description: 'Morceaux longs et structures complexes, influences classiques et jazz.' },
      { name: 'Rock psychédélique', emoji: '🌈', description: 'Sons expérimentaux et effets planants, esprit années 60-70.' },
      { name: 'Punk', emoji: '🤘', description: 'Rock brut, rapide et rebelle, né dans les années 70.' },
      { name: 'Metal', emoji: '🔥', description: 'Guitares saturées et puissance sonore maximale.' },
      { name: 'Grunge', emoji: '🌧️', description: 'Rock sale et désabusé de Seattle, guitares lourdes et voix rauque.' },
      { name: 'Indie Rock', emoji: '🎨', description: 'Rock produit hors des grands labels, esthétique plus personnelle.' },
      { name: 'Hard Rock', emoji: '⚡', description: 'Rock puissant et riffs affirmés, précurseur du metal.' },
    ],
  },
  {
    category: 'Pop / Variété',
    genres: [
      { name: 'Pop', emoji: '🎵', description: 'Mélodies accrocheuses et production soignée, grand public.' },
      { name: 'Variété française', emoji: '🇫🇷', description: 'Chanson populaire française, toutes générations confondues.' },
      { name: 'Chanson française', emoji: '🎶', description: "Tradition du texte travaillé, de Brel à aujourd'hui." },
      { name: 'Synth-pop', emoji: '🎹', description: 'Pop portée par les synthétiseurs, héritière des années 80.' },
      { name: 'K-pop', emoji: '🇰🇷', description: 'Pop coréenne ultra-produite, chorégraphies et groupes iconiques.' },
    ],
  },
  {
    category: 'World / Afro / Latino',
    genres: [
      { name: 'Afrobeat', emoji: '🥁', description: 'Fusion funk/jazz et rythmes yoruba, née au Nigeria avec Fela Kuti.' },
      { name: 'Afro Trap', emoji: '🌍', description: 'Trap mêlée à des sonorités afro, popularisée en France.' },
      { name: 'Amapiano', emoji: '🎹', description: 'House sud-africaine, piano lounge et basses profondes.' },
      { name: 'Reggae', emoji: '🇯🇲', description: "Rythme 'one drop' et basses rondes, né en Jamaïque." },
      { name: 'Dancehall', emoji: '💃', description: 'Version plus rapide et rythmée du reggae, née dans les sound systems jamaïcains.' },
      { name: 'Reggaeton', emoji: '🔥', description: "Rythme 'dembow' entraînant, originaire de Porto Rico et Panama." },
      { name: 'Dembow', emoji: '🇩🇴', description: 'Rythme syncopé dominicain, cousin direct du reggaeton.' },
      { name: 'Salsa', emoji: '💃', description: 'Danse et musique latine, cuivres et percussions afro-cubaines.' },
      { name: 'Latino', emoji: '🌴', description: "Musiques d'Amérique latine au sens large, rythmes chaleureux." },
      { name: 'Musique latino-américaine', emoji: '🎺', description: 'Traditions musicales variées du continent latino-américain.' },
      { name: 'Musique orientale', emoji: '🕌', description: "Gammes et ornementations du Moyen-Orient et d'Afrique du Nord." },
      { name: 'Musique africaine', emoji: '🌍', description: 'Traditions rythmiques et mélodiques du continent africain.' },
      { name: 'Musique asiatique', emoji: '🎐', description: 'Traditions musicales variées du continent asiatique.' },
      { name: 'Musique carnatique', emoji: '🪔', description: "Musique classique du sud de l'Inde, ornementations vocales élaborées." },
      { name: 'Bollywood', emoji: '🎬', description: 'Musique des films indiens, mélange de pop, classique et danse.' },
      { name: 'Flamenco', emoji: '💃', description: "Guitare, chant et palmas d'Andalousie, intensité émotionnelle forte." },
      { name: 'Ska', emoji: '🎷', description: "Ancêtre du reggae, cuivres entraînants et rythme 'offbeat'." },
    ],
  },
  {
    category: 'Jazz / Blues',
    genres: [
      { name: 'Jazz', emoji: '🎷', description: 'Improvisation et harmonies riches, né à La Nouvelle-Orléans.' },
      { name: 'Blues', emoji: '🎸', description: 'Racines afro-américaines, gamme blues et émotion à fleur de peau.' },
      { name: 'Swing', emoji: '🎺', description: 'Jazz dansant des big bands, rythme chaloupé des années 30-40.' },
      { name: 'Bluegrass', emoji: '🪕', description: 'Musique acoustique des Appalaches, banjo et virtuosité instrumentale.' },
    ],
  },
  {
    category: 'Classique',
    genres: [
      { name: 'Classique', emoji: '🎻', description: 'Musique savante occidentale, de Bach aux compositeurs contemporains.' },
      { name: 'Opéra', emoji: '🎭', description: 'Théâtre chanté, voix lyriques et orchestre symphonique.' },
      { name: 'Musique de chambre', emoji: '🎼', description: 'Petites formations instrumentales, intimité et précision.' },
    ],
  },
  {
    category: 'Country / Folk',
    genres: [
      { name: 'Country', emoji: '🤠', description: 'Guitares acoustiques et steel guitar, racines rurales américaines.' },
      { name: 'Folk', emoji: '🪕', description: 'Chant et guitare acoustique, tradition populaire et engagée.' },
    ],
  },
  {
    category: 'Gospel / Religieux',
    genres: [
      { name: 'Gospel', emoji: '✝️', description: 'Chant choral puissant né dans les églises afro-américaines.' },
      { name: 'Musique chrétienne', emoji: '🙏', description: 'Musique portée par un message de foi, tous styles confondus.' },
    ],
  },
  {
    category: 'Autres',
    genres: [
      { name: 'Bande originale', emoji: '🎬', description: 'Musique composée pour accompagner un film ou une série.' },
      { name: 'Musique de jeu vidéo', emoji: '🎮', description: "Composée pour renforcer l'immersion et l'ambiance d'un jeu." },
      { name: 'Comptine', emoji: '🧸', description: 'Chant simple et répétitif destiné aux tout-petits.' },
      { name: 'New Age', emoji: '🕊️', description: 'Musique douce et méditative, pensée pour la détente.' },
      { name: 'Musique indépendante', emoji: '🎙️', description: 'Produite hors des grands circuits, esthétique libre et personnelle.' },
    ],
  },
];

export const ALL_MUSIC_GENRES: string[] = MUSIC_GENRES.flatMap((c) => c.genres.map((g) => g.name));
