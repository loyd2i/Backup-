import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Same hash function as in auth.ts
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'studiolib_salt_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function main() {
  console.log('🌱 Début du seeding...');

  // Créer l'utilisateur de démo
  const hashedPassword = await hashPassword('demo123');
  
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@studiolib.fr' },
    update: {
      password: hashedPassword,
    },
    create: {
      email: 'demo@studiolib.fr',
      password: hashedPassword,
      name: 'Artiste Demo',
      phone: '+33 6 12 34 56 78',
      role: 'artiste',
      bio: 'Auteur-compositeur, ambiances electro-pop. En studio quand je ne suis pas sur scène.',
      city: 'Paris',
      genre: 'Electro-pop',
      instagram: '@artistedemo',
    },
  });

  console.log('✅ Utilisateur demo créé:', demoUser.email);

  // Créer un utilisateur propriétaire de studio
  const studioOwner = await prisma.user.upsert({
    where: { email: 'studio@studiolib.fr' },
    update: {
      password: hashedPassword,
    },
    create: {
      email: 'studio@studiolib.fr',
      password: hashedPassword,
      name: 'Studio Alpha',
      phone: '+33 1 23 45 67 89',
      role: 'studio_owner',
    },
  });

  console.log('✅ Propriétaire studio créé:', studioOwner.email);

  // Créer des studios de démonstration
  const studios = [
    {
      id: 'studio-alpha',
      name: 'Studio Alpha',
      description: 'Studio professionnel d\'enregistrement et de mixage situé en plein cœur de Paris. Équipement haut de gamme et acoustique optimisée.',
      location: 'Paris 11ème',
      address: '42 rue de la Roquette, 75011 Paris',
      type: 'professionnel',
      pricePerHour: 80,
      rating: 4.8,
      equipment: 'Pro Tools HDX, Neumann U87, SSL Console, Traitement acoustique premium',
      capacity: 8,
      latitude: 48.8566,
      longitude: 2.3522,
    },
    {
      id: 'beat-lab',
      name: 'Beat Lab',
      description: 'Home studio spécialisé dans la production beats et le mix hip-hop. Ambiance créative et prix accessibles.',
      location: 'Montreuil',
      address: '15 rue de Paris, 93100 Montreuil',
      type: 'home_studio',
      pricePerHour: 35,
      rating: 4.5,
      equipment: 'FL Studio, Ableton Live, Maschine, Moniteurs KRK',
      capacity: 4,
      latitude: 48.8647,
      longitude: 2.4417,
    },
    {
      id: 'sound-factory',
      name: 'Sound Factory',
      description: 'Grand studio de production avec plusieurs cabines et une salle de prise de son live. Idéal pour les groupes.',
      location: 'Boulogne-Billancourt',
      address: '8 avenue Jean-Baptiste Clément, 92100 Boulogne',
      type: 'professionnel',
      pricePerHour: 120,
      rating: 4.9,
      equipment: 'Console API, Pro Tools, Logic Pro, Micros Neumann & AKG, Piano à queue',
      capacity: 15,
      latitude: 48.8396,
      longitude: 2.2389,
    },
    {
      id: 'vocal-booth-paris',
      name: 'Vocal Booth Paris',
      description: 'Studio spécialisé dans l\'enregistrement voix et podcast. Cabine insonorisée avec une acoustique parfaite.',
      location: 'Paris 18ème',
      address: '25 rue de Clignancourt, 75018 Paris',
      type: 'professionnel',
      pricePerHour: 55,
      rating: 4.7,
      equipment: 'Neumann TLM 103, Avalon 737, Pro Tools, Traitement acoustique professionnel',
      capacity: 3,
      latitude: 48.8935,
      longitude: 2.3476,
    },
    {
      id: 'maison-du-son',
      name: 'Maison du Son',
      description: 'Home studio convivial pour les projets indépendants. Parfait pour les demos et premiers essais.',
      location: 'Villejuif',
      address: '3 rue Paul Armangot, 94800 Villejuif',
      type: 'home_studio',
      pricePerHour: 25,
      rating: 4.3,
      equipment: 'Ableton Live, Interface Focusrite, Micro Rode NT1-A',
      capacity: 3,
      latitude: 48.8032,
      longitude: 2.3664,
    },
    // Studios supplémentaires générés avec un visuel distinct (voir
    // public/demo/studios/*.jpg) pour peupler la carte et la liste au-delà
    // de l'Île-de-France.
    {
      id: 'la-chambre-noire',
      name: 'La Chambre Noire',
      description: 'Studio d\'enregistrement confidentiel dans le 20ème, pensé pour les sessions voix et les prods qui demandent du calme.',
      location: 'Paris 20ème',
      address: '12 rue des Panoyaux, 75020 Paris',
      type: 'professionnel',
      pricePerHour: 70,
      rating: 4.6,
      imageUrl: '/demo/studios/la-chambre-noire.jpg',
      coverUrl: '/demo/studios/la-chambre-noire.jpg',
      accentColor: '#10b981',
      equipment: 'Pro Tools, Universal Audio Apollo, Neumann TLM 103, Monitoring Genelec',
      capacity: 5,
      latitude: 48.8663,
      longitude: 2.4012,
    },
    {
      id: 'atelier-frequence',
      name: 'Atelier Fréquence',
      description: 'Studio lyonnais polyvalent, de la prise de son live au mixage, avec une cabine isolée dédiée aux voix.',
      location: 'Lyon',
      address: '5 rue Sala, 69002 Lyon',
      type: 'professionnel',
      pricePerHour: 65,
      rating: 4.4,
      imageUrl: '/demo/studios/atelier-frequence.jpg',
      coverUrl: '/demo/studios/atelier-frequence.jpg',
      accentColor: '#eab308',
      equipment: 'Logic Pro, API Console, AKG C414, Batterie Gretsch',
      capacity: 6,
      latitude: 45.7640,
      longitude: 4.8357,
    },
    {
      id: 'studio-horizon',
      name: 'Studio Horizon',
      description: 'Grand studio marseillais avec vue sur le Vieux-Port, équipement haut de gamme pour productions ambitieuses.',
      location: 'Marseille',
      address: '18 rue Sainte, 13001 Marseille',
      type: 'professionnel',
      pricePerHour: 90,
      rating: 4.9,
      imageUrl: '/demo/studios/studio-horizon.jpg',
      coverUrl: '/demo/studios/studio-horizon.jpg',
      accentColor: '#f97316',
      equipment: 'Console SSL, Pro Tools HDX, Neumann U87, Piano droit',
      capacity: 10,
      latitude: 43.2965,
      longitude: 5.3698,
    },
    {
      id: 'black-box-studio',
      name: 'Black Box Studio',
      description: 'Home studio toulousain orienté rap et trap, cabine vocale traitée et bibliothèque de instrus maison.',
      location: 'Toulouse',
      address: '7 rue des Filatiers, 31000 Toulouse',
      type: 'home_studio',
      pricePerHour: 40,
      rating: 4.2,
      imageUrl: '/demo/studios/black-box-studio.jpg',
      coverUrl: '/demo/studios/black-box-studio.jpg',
      accentColor: '#ef4444',
      equipment: 'FL Studio, Interface Focusrite Clarett, Micro Rode NT1',
      capacity: 3,
      latitude: 43.6047,
      longitude: 1.4442,
    },
    {
      id: 'le-repaire-sonore',
      name: 'Le Repaire Sonore',
      description: 'Studio nantais convivial pour groupes et projets indé, salle de répétition attenante.',
      location: 'Nantes',
      address: '22 rue de Strasbourg, 44000 Nantes',
      type: 'professionnel',
      pricePerHour: 50,
      rating: 4.6,
      imageUrl: '/demo/studios/le-repaire-sonore.jpg',
      coverUrl: '/demo/studios/le-repaire-sonore.jpg',
      accentColor: '#ec4899',
      equipment: 'Ableton Live, Console Yamaha, Micros Shure SM7B, Batterie complète',
      capacity: 7,
      latitude: 47.2184,
      longitude: -1.5536,
    },
    {
      id: 'daylight-session',
      name: 'Daylight Session',
      description: 'Studio bordelais baigné de lumière naturelle, parfait pour les sessions acoustiques et folk.',
      location: 'Bordeaux',
      address: '9 rue Notre-Dame, 33000 Bordeaux',
      type: 'home_studio',
      pricePerHour: 38,
      rating: 4.8,
      imageUrl: '/demo/studios/daylight-session.jpg',
      coverUrl: '/demo/studios/daylight-session.jpg',
      accentColor: '#a855f7',
      equipment: 'Ableton Live, Micro Neumann KM 184, Guitares & clavier Rhodes sur place',
      capacity: 4,
      latitude: 44.8378,
      longitude: -0.5792,
    },
  ];

  for (const studioData of studios) {
    const studio = await prisma.studio.upsert({
      where: { id: studioData.id },
      update: {},
      create: {
        ...studioData,
        ownerId: studioOwner.id,
      },
    });

    // Ajouter les disponibilités (horaires d'ouverture)
    const availabilities = [
      { dayOfWeek: 1, startTime: '10:00', endTime: '20:00' }, // Lundi
      { dayOfWeek: 2, startTime: '10:00', endTime: '20:00' }, // Mardi
      { dayOfWeek: 3, startTime: '10:00', endTime: '20:00' }, // Mercredi
      { dayOfWeek: 4, startTime: '10:00', endTime: '20:00' }, // Jeudi
      { dayOfWeek: 5, startTime: '10:00', endTime: '22:00' }, // Vendredi
      { dayOfWeek: 6, startTime: '12:00', endTime: '18:00' }, // Samedi
    ];

    for (const avail of availabilities) {
      await prisma.availability.upsert({
        where: {
          studioId_dayOfWeek: {
            studioId: studio.id,
            dayOfWeek: avail.dayOfWeek,
          },
        },
        update: {},
        create: {
          studioId: studio.id,
          ...avail,
          isActive: true,
        },
      });
    }

    // Supprimer les anciens tarifs et ajouter les nouveaux
    await prisma.pricingTier.deleteMany({
      where: { studioId: studio.id }
    });

    const pricingTiers = [
      { name: 'Séance 2h', description: 'Séance standard de 2 heures', price: studioData.pricePerHour * 2, duration: 2 },
      { name: 'Demi-journée', description: '4 heures de studio', price: studioData.pricePerHour * 3.5, duration: 4 },
      { name: 'Journée complète', description: '8 heures de studio', price: studioData.pricePerHour * 6, duration: 8 },
    ];

    for (const tier of pricingTiers) {
      await prisma.pricingTier.create({
        data: {
          studioId: studio.id,
          ...tier,
          unit: 'heure',
        },
      });
    }

    // Abonnement annuel actif par défaut pour les studios de démo
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
    await prisma.studioSubscription.upsert({
      where: { studioId: studio.id },
      update: {},
      create: {
        studioId: studio.id,
        plan: 'annual',
        monthlyPrice: 15,
        status: 'active',
        currentPeriodEnd: oneYearFromNow,
        stripeSubscriptionId: `sub_demo_${studio.id}`,
      },
    });

    console.log('✅ Studio créé:', studio.name);
  }

  // Créer des catégories de forum
  const categories = [
    { name: 'Technique', description: 'Questions techniques sur le son et l\'enregistrement', slug: 'technique', icon: 'settings' },
    { name: 'Matériel', description: 'Micros, enceintes, interfaces audio...', slug: 'materiel', icon: 'speaker' },
    { name: 'Mixage & Mastering', description: 'Conseils et astuces de mixage', slug: 'mixage-mastering', icon: 'sliders' },
    { name: 'Productions', description: 'Partagez vos créations et obtenez des retours', slug: 'productions', icon: 'music' },
    { name: 'Studios', description: 'Discussions sur les studios et réservations', slug: 'studios', icon: 'building' },
  ];

  const categoryBySlug: Record<string, { id: string }> = {};
  for (const cat of categories) {
    const created = await prisma.forumCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryBySlug[cat.slug] = created;
  }

  console.log('✅ Catégories forum créées');

  // Profils clients/artistes de démonstration, chacun avec un avatar généré
  // distinct (voir public/demo/avatars/*.jpg), pour peupler le forum avec
  // des profils variés plutôt que des initiales uniformes.
  const demoClients = [
    { slug: 'lea-fontaine', name: 'Léa Fontaine', city: 'Lyon', genre: 'Pop' },
    { slug: 'karim-belkacem', name: 'Karim Belkacem', city: 'Marseille', genre: 'Rap/Trap' },
    { slug: 'ines-dubreuil', name: 'Inès Dubreuil', city: 'Nantes', genre: 'Folk' },
    { slug: 'thomas-royer', name: 'Thomas Royer', city: 'Lille', genre: 'Électro' },
    { slug: 'maya-chevallier', name: 'Maya Chevallier', city: 'Bordeaux', genre: 'R&B/Soul' },
    { slug: 'yanis-haddad', name: 'Yanis Haddad', city: 'Toulouse', genre: 'Hip-hop' },
    { slug: 'clara-vasseur', name: 'Clara Vasseur', city: 'Strasbourg', genre: 'Indie rock' },
    { slug: 'noah-lefebvre', name: 'Noah Lefebvre', city: 'Rennes', genre: 'Lo-fi' },
    { slug: 'jade-moreau', name: 'Jade Moreau', city: 'Nice', genre: 'Variété française' },
    { slug: 'samuel-girard', name: 'Samuel Girard', city: 'Paris', genre: 'Jazz/fusion' },
  ];

  const demoClientUsers: Record<string, { id: string; name: string }> = {};
  for (const c of demoClients) {
    const email = `${c.slug.replace(/-/g, '.')}@demo.studiolib.fr`;
    const avatar = `/demo/avatars/${c.slug}.jpg`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { avatar },
      create: {
        email,
        password: hashedPassword,
        name: c.name,
        role: 'artiste',
        city: c.city,
        genre: c.genre,
        bio: `${c.genre} — ${c.city}.`,
        avatar,
      },
    });
    demoClientUsers[c.slug] = user;
  }

  console.log('✅ Profils clients de démonstration créés');

  // Posts de forum de démonstration, un par profil client, répartis sur les
  // catégories existantes.
  const demoPosts = [
    { author: 'lea-fontaine', category: 'productions', title: 'Mon premier EP enfin terminé !', content: 'Après des mois de travail, mon EP 4 titres est bouclé. Un mix de pop et d\'ambiances electro. Des retours sont les bienvenus !' },
    { author: 'karim-belkacem', category: 'studios', title: 'Quel studio pour enregistrer du rap à petit prix sur Marseille ?', content: 'Je cherche un studio pas trop cher pour poser quelques freestyles sur Marseille, idéalement avec une bonne cabine vocale. Des recommandations ?' },
    { author: 'ines-dubreuil', category: 'technique', title: 'Comment éviter le bruit de fond sur un enregistrement guitare/voix ?', content: 'J\'enregistre chez moi avec un simple micro à condensateur et j\'ai toujours un léger souffle en fond. Des astuces de traitement ou de prise de son ?' },
    { author: 'thomas-royer', category: 'materiel', title: 'Avis sur une interface audio pour home studio électro ?', content: 'Je veux upgrader mon interface actuelle pour un home studio électro. Budget raisonnable, plutôt 2 à 4 entrées. Vos retours d\'expérience ?' },
    { author: 'maya-chevallier', category: 'mixage-mastering', title: 'Besoin de conseils pour un mix voix R&B plus chaud', content: 'Mon mix sonne un peu froid sur la voix lead. Des pistes pour un rendu plus chaud et présent, façon R&B/soul ?' },
    { author: 'yanis-haddad', category: 'productions', title: 'Je partage mon dernier freestyle, vos retours ?', content: 'Nouveau freestyle posté cette semaine, instru maison. Curieux d\'avoir vos avis sur le flow et le mix.' },
    { author: 'clara-vasseur', category: 'studios', title: 'Studio avec cabine batterie correcte sur Strasbourg ?', content: 'On cherche un studio pour enregistrer notre groupe indie rock, avec une vraie cabine batterie isolée. Des adresses sur Strasbourg ?' },
    { author: 'noah-lefebvre', category: 'technique', title: 'Normalisation LUFS : quelle cible viser pour du lo-fi ?', content: 'Je fais du lo-fi assez calme et je me demande si je dois viser les mêmes cibles LUFS que pour un morceau pop classique, ou rester plus bas.' },
    { author: 'jade-moreau', category: 'materiel', title: 'Micro à moins de 200€ pour de la variété française ?', content: 'Je cherche un micro voix correct sous les 200€ pour mes maquettes de variété française. Des modèles à recommander ?' },
    { author: 'samuel-girard', category: 'mixage-mastering', title: 'Mastering jazz : garder de la dynamique ou pas ?', content: 'Sur un morceau de jazz/fusion assez vivant, jusqu\'où pousser le mastering sans tuer la dynamique naturelle du groupe ?' },
  ];

  const demoPostRecords: Record<string, { id: string }> = {};
  const seedNow = Date.now();
  for (let i = 0; i < demoPosts.length; i++) {
    const p = demoPosts[i];
    // Étalés sur les ~3 dernières semaines, pour ne pas tous dater d'aujourd'hui
    const createdAt = new Date(seedNow - (demoPosts.length - i) * 2 * 24 * 60 * 60 * 1000);
    const slug = p.title
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const post = await prisma.forumPost.upsert({
      where: { slug },
      update: {},
      create: {
        title: p.title,
        content: p.content,
        slug,
        authorId: demoClientUsers[p.author].id,
        categoryId: categoryBySlug[p.category].id,
        createdAt,
        lastActivityAt: createdAt,
      },
    });
    demoPostRecords[p.author] = post;
  }

  console.log('✅ Posts de forum de démonstration créés');

  // Quelques commentaires croisés entre profils, pour que le forum ne soit
  // pas qu'une liste de posts sans échange.
  const demoComments = [
    { on: 'lea-fontaine', author: 'samuel-girard', content: 'Belle prod, j\'aime beaucoup l\'ambiance du 2ème titre !' },
    { on: 'karim-belkacem', author: 'yanis-haddad', content: 'Black Box Studio à Toulouse est pas mal niveau prix si jamais tu descends par ici.' },
    { on: 'ines-dubreuil', author: 'clara-vasseur', content: 'Essaie de t\'éloigner un peu plus du micro et de couper les basses fréquences inutiles au mix, ça aide souvent.' },
    { on: 'thomas-royer', author: 'noah-lefebvre', content: 'Le Focusrite Clarett+ fait très bien le job pour ce budget, je recommande.' },
    { on: 'maya-chevallier', author: 'jade-moreau', content: 'Un peu de saturation douce sur la voix peut donner ce grain chaud que tu cherches.' },
    { on: 'yanis-haddad', author: 'karim-belkacem', content: 'Le flow est propre, le mix pourrait juste respirer un peu plus sur le refrain.' },
  ];

  for (const c of demoComments) {
    const post = demoPostRecords[c.on];
    const author = demoClientUsers[c.author];
    if (!post || !author) continue;
    const existing = await prisma.forumComment.findFirst({
      where: { postId: post.id, authorId: author.id },
    });
    if (existing) continue;
    await prisma.forumComment.create({
      data: { content: c.content, postId: post.id, authorId: author.id },
    });
  }

  console.log('✅ Commentaires de démonstration créés');

  // Bannières publicitaires de démo (partenariats directs, voir BUSINESS-PLAN.md)
  await prisma.adBanner.upsert({
    where: { id: 'demo-ad-left' },
    update: {},
    create: {
      id: 'demo-ad-left',
      position: 'left',
      advertiserName: 'Harmonix École de Musique',
      linkUrl: 'https://example.com/harmonix',
    },
  });
  await prisma.adBanner.upsert({
    where: { id: 'demo-ad-right' },
    update: {},
    create: {
      id: 'demo-ad-right',
      position: 'right',
      advertiserName: 'SoundGear Store',
      linkUrl: 'https://example.com/soundgear',
    },
  });

  console.log('✅ Bannières publicitaires de démo créées');

  console.log('🎉 Seeding terminé avec succès!');
  console.log('');
  console.log('📋 Identifiants de connexion:');
  console.log('   Artiste: demo@studiolib.fr / demo123');
  console.log('   Studio:  studio@studiolib.fr / demo123');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
