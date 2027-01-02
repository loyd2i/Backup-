import { create } from 'zustand';

export type PageType = 'landing' | 'login' | 'register' | 'accueil' | 'rendezvous' | 'creations' | 'messagerie' | 'reglages' | 'forum' | 'e-studio' | 'onelib' | 'onelib-kit' | 'marketplace';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  phone?: string | null;
  avatar?: string | null;
  backgroundUrl?: string | null;
  onboardingSeenAt?: string | null;
}

interface Studio {
  id: string;
  name: string;
  location: string;
  type: string;
  pricePerHour: number;
  rating: number;
  description?: string | null;
}

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  duration: number;
  status: string;
  notes?: string | null;
  totalPrice?: number | null;
  studio: { id: string; name: string; location: string };
}

interface Track {
  id: string;
  title: string;
  artist: string;
  bpm?: number | null;
  key?: string | null;
  studioName?: string | null;
  status: string;
  createdAt: string;
}

interface Text {
  id: string;
  title: string;
  artist: string;
  content?: string | null;
  createdAt: string;
}

interface Message {
  id: string;
  content: string;
  subject?: string | null;
  type: string;
  amount?: number | null;
  description?: string | null;
  isRead: boolean;
  createdAt: string;
  sender: { id: string; name: string; role: string };
  receiver: { id: string; name: string; role: string };
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  slug: string;
  views: number;
  isPinned: boolean;
  createdAt: string;
  author: { id: string; name: string; avatar?: string | null };
  category: { id: string; name: string; slug: string };
  _count?: { comments: number; likes: number };
}

interface ForumCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  _count?: { posts: number };
}

interface AppState {
  // Navigation
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;

  // Session E-Studio à ouvrir automatiquement en arrivant sur la page E-Studio
  // (ex: bouton "Rejoindre" depuis une réservation confirmée)
  pendingEStudioSessionId: string | null;
  setPendingEStudioSessionId: (sessionId: string | null) => void;

  // Release Onelib à ouvrir automatiquement en arrivant sur la page Onelib
  // (bouton "Envoyer vers Onelib" depuis une track terminée dans Créations)
  pendingOnelibReleaseId: string | null;
  setPendingOnelibReleaseId: (releaseId: string | null) => void;

  // Idem pour une collection (album/playlist) Onelib, utilisé par les boutons
  // "Modifier" du Kit artiste
  pendingOnelibCollectionId: string | null;
  setPendingOnelibCollectionId: (collectionId: string | null) => void;

  // Ouvre directement le formulaire d'édition du profil en arrivant sur
  // Réglages (ex: juste après une inscription depuis l'outil public de
  // normalisation, pour compléter photo/bio/réseaux sans clic superflu).
  pendingProfileEdit: boolean;
  setPendingProfileEdit: (pending: boolean) => void;

  // Conversation à ouvrir directement en arrivant sur Messagerie (bouton
  // "Contacter" depuis une réservation, côté studio comme côté artiste).
  // Le nom est fourni pour afficher tout de suite l'en-tête de la
  // conversation même si aucun message n'a encore été échangé.
  pendingConversationUserId: string | null;
  pendingConversationUserName: string | null;
  setPendingConversationUserId: (userId: string | null, userName?: string | null) => void;

  // User
  user: User | null;
  setUser: (user: User | null) => void;
  isLoggedIn: boolean;
  
  // Data
  studios: Studio[];
  setStudios: (studios: Studio[]) => void;
  
  appointments: Appointment[];
  setAppointments: (appointments: Appointment[]) => void;
  
  tracks: Track[];
  setTracks: (tracks: Track[]) => void;
  
  texts: Text[];
  setTexts: (texts: Text[]) => void;
  
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  
  forumPosts: ForumPost[];
  setForumPosts: (posts: ForumPost[]) => void;
  
  forumCategories: ForumCategory[];
  setForumCategories: (categories: ForumCategory[]) => void;
  
  selectedForumCategory: string | null;
  setSelectedForumCategory: (categoryId: string | null) => void;
  
  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // Actions
  login: (user: User) => void;
  logout: () => void;
  fetchData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Navigation
  currentPage: 'landing',
  setCurrentPage: (page) => set({ currentPage: page }),

  pendingEStudioSessionId: null,
  setPendingEStudioSessionId: (sessionId) => set({ pendingEStudioSessionId: sessionId }),

  pendingOnelibReleaseId: null,
  setPendingOnelibReleaseId: (releaseId) => set({ pendingOnelibReleaseId: releaseId }),

  pendingOnelibCollectionId: null,
  setPendingOnelibCollectionId: (collectionId) => set({ pendingOnelibCollectionId: collectionId }),

  pendingProfileEdit: false,
  setPendingProfileEdit: (pending) => set({ pendingProfileEdit: pending }),

  pendingConversationUserId: null,
  pendingConversationUserName: null,
  setPendingConversationUserId: (userId, userName) => set({ pendingConversationUserId: userId, pendingConversationUserName: userName ?? null }),

  // User
  user: null,
  setUser: (user) => set({ user, isLoggedIn: !!user }),
  isLoggedIn: false,
  
  // Data
  studios: [],
  setStudios: (studios) => set({ studios }),
  
  appointments: [],
  setAppointments: (appointments) => set({ appointments }),
  
  tracks: [],
  setTracks: (tracks) => set({ tracks }),
  
  texts: [],
  setTexts: (texts) => set({ texts }),
  
  messages: [],
  setMessages: (messages) => set({ messages }),
  
  forumPosts: [],
  setForumPosts: (posts) => set({ forumPosts: posts }),
  
  forumCategories: [],
  setForumCategories: (categories) => set({ forumCategories: categories }),
  
  selectedForumCategory: null,
  setSelectedForumCategory: (categoryId) => set({ selectedForumCategory: categoryId }),
  
  // Loading
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
  
  // Actions
  login: (user) => set({ user, isLoggedIn: true, currentPage: 'accueil' }),
  logout: () => set({ 
    user: null, 
    isLoggedIn: false, 
    currentPage: 'login',
    studios: [],
    appointments: [],
    tracks: [],
    texts: [],
    messages: [],
    forumPosts: []
  }),
  
  fetchData: async () => {
    const { isLoggedIn } = get();
    if (!isLoggedIn) return;
    
    set({ isLoading: true });
    
    try {
      // Fetch all data in parallel
      const [studiosRes, appointmentsRes, tracksRes, textsRes, messagesRes, categoriesRes] = await Promise.all([
        fetch('/api/studios'),
        fetch('/api/appointments'),
        fetch('/api/tracks'),
        fetch('/api/texts'),
        fetch('/api/messages'),
        fetch('/api/forum/categories')
      ]);
      
      const [studiosData, appointmentsData, tracksData, textsData, messagesData, categoriesData] = await Promise.all([
        studiosRes.json(),
        appointmentsRes.json(),
        tracksRes.json(),
        textsRes.json(),
        messagesRes.json(),
        categoriesRes.json()
      ]);
      
      set({
        studios: studiosData.studios || [],
        appointments: appointmentsData.appointments || [],
        tracks: tracksData.tracks || [],
        texts: textsData.texts || [],
        messages: messagesData.messages || [],
        forumCategories: categoriesData.categories || [],
        isLoading: false
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      set({ isLoading: false });
    }
  }
}));
