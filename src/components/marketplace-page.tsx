'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { MARKETPLACE_COMMISSION_RATE } from '@/lib/tax-config';
import { MUSICAL_KEYS } from '@/lib/music-keys';
import { MUSIC_GENRES } from '@/lib/music-genres';
import EmptyState from './ui/empty-state';
import { ShoppingBag, Music4, Disc3, Upload, X, Wallet, Download, User as UserIcon, Search, SlidersHorizontal } from 'lucide-react';

interface MarketplaceItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: number;
  bpm: number | null;
  key: string | null;
  genre: string | null;
  audioUrl: string;
  coverUrl: string | null;
  createdAt: string;
  seller: { id: string; name: string; avatar: string | null };
  _count?: { purchases: number };
}

interface Purchase {
  id: string;
  pricePaid: number;
  createdAt: string;
  item: MarketplaceItem;
}

const CATEGORIES = [
  { value: 'sample_pack', label: 'Sample pack' },
  { value: 'instru', label: 'Instru' },
];

function categoryLabel(value: string) {
  return CATEGORIES.find((c) => c.value === value)?.label || value;
}

type SortOption = 'recent' | 'price_asc' | 'price_desc' | 'popular';

interface MarketplaceFilters {
  category: string;
  priceMax: number;
  bpmMin: string;
  bpmMax: string;
  key: string;
  genres: string[];
  sort: SortOption;
}

const EMPTY_MARKETPLACE_FILTERS: MarketplaceFilters = {
  category: 'all',
  priceMax: 200,
  bpmMin: '',
  bpmMax: '',
  key: '',
  genres: [],
  sort: 'recent',
};

export default function MarketplacePage() {
  const user = useAppStore((state) => state.user);
  const [activeTab, setActiveTab] = useState<'browse' | 'purchases' | 'sell'>('browse');
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [myListings, setMyListings] = useState<MarketplaceItem[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [ownedItemIds, setOwnedItemIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<MarketplaceFilters>(EMPTY_MARKETPLACE_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [salesCount, setSalesCount] = useState(0);

  // Formulaire de publication
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<'sample_pack' | 'instru'>('sample_pack');
  const [newPrice, setNewPrice] = useState('');
  const [newBpm, setNewBpm] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newGenres, setNewGenres] = useState<string[]>([]);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');

  useEffect(() => {
    fetchItems();
    fetchPurchases();
    fetchMyListings();
    fetchWallet();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/marketplace');
      const data = await res.json();
      setItems(data.items || []);
    } catch (error) {
      console.error('Error fetching marketplace items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPurchases = async () => {
    try {
      const res = await fetch('/api/marketplace/my-purchases');
      const data = await res.json();
      const list: Purchase[] = data.purchases || [];
      setPurchases(list);
      setOwnedItemIds(new Set(list.map((p) => p.item.id)));
    } catch {
      // best-effort
    }
  };

  const fetchMyListings = async () => {
    try {
      const res = await fetch('/api/marketplace?sellerId=me');
      const data = await res.json();
      setMyListings(data.items || []);
    } catch {
      // best-effort
    }
  };

  const fetchWallet = async () => {
    try {
      const res = await fetch('/api/marketplace/wallet');
      const data = await res.json();
      setWalletBalance(data.walletBalance || 0);
      setSalesCount(data.salesCount || 0);
    } catch {
      // best-effort
    }
  };

  const handlePurchase = async (itemId: string) => {
    setPurchasingId(itemId);
    try {
      const res = await fetch(`/api/marketplace/${itemId}/purchase`, { method: 'POST' });
      if (res.ok) {
        await fetchPurchases();
      } else {
        const data = await res.json();
        alert(data.error || 'Erreur lors de l\'achat');
      }
    } finally {
      setPurchasingId(null);
    }
  };

  const handlePublish = async () => {
    setPublishError('');
    if (!newTitle || !newPrice || !newFile) {
      setPublishError('Titre, prix et fichier audio sont requis');
      return;
    }
    setIsPublishing(true);
    try {
      const formData = new FormData();
      formData.append('title', newTitle);
      formData.append('description', newDescription);
      formData.append('category', newCategory);
      formData.append('price', newPrice);
      if (newBpm) formData.append('bpm', newBpm);
      if (newKey) formData.append('key', newKey);
      if (newGenres.length > 0) formData.append('genre', newGenres.join(', '));
      formData.append('audioFile', newFile);

      const res = await fetch('/api/marketplace', { method: 'POST', body: formData });
      if (res.ok) {
        setNewTitle('');
        setNewDescription('');
        setNewPrice('');
        setNewBpm('');
        setNewKey('');
        setNewGenres([]);
        setNewFile(null);
        fetchMyListings();
        fetchItems();
      } else {
        const data = await res.json();
        setPublishError(data.error || 'Erreur lors de la publication');
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDeleteListing = async (itemId: string) => {
    if (!window.confirm('Retirer cette annonce ? Les achats déjà effectués restent valides.')) return;
    await fetch(`/api/marketplace/${itemId}`, { method: 'DELETE' });
    fetchMyListings();
    fetchItems();
  };

  // Tags de genre réellement utilisés par au moins une annonce - pour
  // n'afficher que des filtres pouvant réellement donner un résultat.
  const allGenres = Array.from(
    new Set(
      items.flatMap((item) => (item.genre || '').split(',').map((g) => g.trim()).filter(Boolean))
    )
  ).sort((a, b) => a.localeCompare(b));

  const browsableItems = items.filter((item) => item.seller.id !== user?.id);

  const filteredItems = browsableItems
    .filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.genre || '').toLowerCase().includes(q) ||
        item.seller.name.toLowerCase().includes(q);

      const matchesCategory = filters.category === 'all' || item.category === filters.category;
      const matchesPrice = item.price <= filters.priceMax;
      const matchesBpmMin = !filters.bpmMin || (item.bpm !== null && item.bpm >= Number(filters.bpmMin));
      const matchesBpmMax = !filters.bpmMax || (item.bpm !== null && item.bpm <= Number(filters.bpmMax));
      const matchesKey = !filters.key || item.key === filters.key;
      const itemGenres = (item.genre || '').split(',').map((g) => g.trim());
      const matchesGenre = filters.genres.length === 0 || filters.genres.some((g) => itemGenres.includes(g));

      return matchesSearch && matchesCategory && matchesPrice && matchesBpmMin && matchesBpmMax && matchesKey && matchesGenre;
    })
    .sort((a, b) => {
      if (filters.sort === 'price_asc') return a.price - b.price;
      if (filters.sort === 'price_desc') return b.price - a.price;
      if (filters.sort === 'popular') return (b._count?.purchases || 0) - (a._count?.purchases || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const renderItemCard = (item: MarketplaceItem, options?: { showBuy?: boolean }) => {
    const isOwned = ownedItemIds.has(item.id);
    return (
      <div key={item.id} className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] overflow-hidden">
        <div className="aspect-square bg-[#2a2a2a] flex items-center justify-center relative">
          {item.coverUrl ? (
            <img src={item.coverUrl} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <Disc3 className="w-12 h-12 text-gray-600" />
          )}
          <span className="absolute top-2 left-2 text-[11px] px-2 py-1 rounded-full bg-black/60 text-white">
            {categoryLabel(item.category)}
          </span>
        </div>
        <div className="p-4">
          <p className="text-white font-medium truncate">{item.title}</p>
          <p className="text-gray-500 text-xs flex items-center gap-1 mt-0.5">
            <UserIcon className="w-3 h-3" /> {item.seller.name}
          </p>
          {(item.bpm || item.key || item.genre) && (
            <div className="flex flex-wrap gap-1 mt-2">
              {item.bpm && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#2a2a2a] text-gray-400">{item.bpm} BPM</span>
              )}
              {item.key && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#2a2a2a] text-gray-400">{item.key}</span>
              )}
              {(item.genre || '').split(',').map((g) => g.trim()).filter(Boolean).map((g) => (
                <span key={g} className="text-[11px] px-2 py-0.5 rounded-full bg-[#2a2a2a] text-gray-400">{g}</span>
              ))}
            </div>
          )}
          {item.description && (
            <p className="text-gray-500 text-sm mt-2 line-clamp-2">{item.description}</p>
          )}
          {(isOwned || item.seller.id === user?.id) && (
            <audio controls src={item.audioUrl} className="w-full mt-3 h-9" />
          )}
          <div className="flex items-center justify-between mt-3">
            <span className="text-[#6366f1] font-bold">{item.price}€</span>
            {options?.showBuy && (
              isOwned ? (
                <a
                  href={item.audioUrl}
                  download
                  className="flex items-center gap-1 text-sm px-3 py-2 rounded-lg bg-green-500/20 text-green-400"
                >
                  <Download className="w-4 h-4" /> Télécharger
                </a>
              ) : (
                <button
                  onClick={() => handlePurchase(item.id)}
                  disabled={purchasingId === item.id}
                  className="text-sm px-3 py-2 rounded-lg bg-[#6366f1] text-white hover:bg-[#5558e3] transition-colors disabled:opacity-50"
                >
                  {purchasingId === item.id ? 'Achat...' : 'Acheter'}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 bg-[#6366f1] rounded-xl flex items-center justify-center">
          <ShoppingBag className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Marketplace</h1>
          <p className="text-gray-500 text-sm">Sample packs et instrus entre artistes</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6 overflow-x-auto">
        {[
          { id: 'browse' as const, label: 'Parcourir' },
          { id: 'purchases' as const, label: 'Mes achats' },
          { id: 'sell' as const, label: 'Vendre' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-[#6366f1] text-white'
                : 'bg-[#1a1a1a] text-gray-400 hover:text-white border border-[#2a2a2a]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'browse' && (
        <div>
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un sample pack, une instru, un style..."
                className="w-full bg-[#1a1a1a] text-white placeholder:text-gray-500 h-11 rounded-xl pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-[#6366f1] text-sm border border-[#2a2a2a] focus:border-[#6366f1]"
              />
            </div>
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value as SortOption })}
              className="bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a] rounded-xl px-3 text-sm focus:outline-none focus:border-[#6366f1]"
            >
              <option value="recent">Plus récents</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="popular">Plus vendus</option>
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 h-11 rounded-xl transition-all font-medium text-sm ${
                showFilters
                  ? 'bg-[#6366f1] text-white'
                  : 'bg-[#1a1a1a] text-gray-400 hover:text-white border border-[#2a2a2a] hover:border-[#6366f1]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filtres</span>
            </button>
          </div>

          <div className="flex items-center gap-2 mb-5">
            {[{ value: 'all', label: 'Tout' }, ...CATEGORIES].map((c) => (
              <button
                key={c.value}
                onClick={() => setFilters({ ...filters, category: c.value })}
                className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                  filters.category === c.value
                    ? 'bg-[#6366f1]/20 text-[#6366f1]'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {showFilters && (
            <div className="mb-5 bg-[#1a1a1a] rounded-2xl p-5 border border-[#2a2a2a] space-y-5">
              <div>
                <label className="text-gray-400 text-sm mb-3 block font-medium">Prix max</label>
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="5"
                  value={filters.priceMax}
                  onChange={(e) => setFilters({ ...filters, priceMax: parseInt(e.target.value) })}
                  className="w-full accent-[#6366f1] h-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>0€</span>
                  <span className="text-[#6366f1] font-bold text-sm">{filters.priceMax}€</span>
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-sm mb-3 block font-medium">BPM</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={filters.bpmMin}
                    onChange={(e) => setFilters({ ...filters, bpmMin: e.target.value })}
                    placeholder="Min"
                    className="w-24 bg-[#2a2a2a] text-white rounded-lg p-2.5 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
                  />
                  <span className="text-gray-500 text-sm">à</span>
                  <input
                    type="number"
                    min={0}
                    value={filters.bpmMax}
                    onChange={(e) => setFilters({ ...filters, bpmMax: e.target.value })}
                    placeholder="Max"
                    className="w-24 bg-[#2a2a2a] text-white rounded-lg p-2.5 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-sm mb-3 block font-medium">Tonalité</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilters({ ...filters, key: '' })}
                    className={`py-1.5 px-3 rounded-full text-sm font-medium transition-all ${
                      filters.key === '' ? 'bg-[#6366f1] text-white' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'
                    }`}
                  >
                    Toutes
                  </button>
                  {MUSICAL_KEYS.map((k) => (
                    <button
                      key={k}
                      onClick={() => setFilters({ ...filters, key: k })}
                      className={`py-1.5 px-3 rounded-full text-sm font-medium transition-all ${
                        filters.key === k ? 'bg-[#6366f1] text-white' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              {allGenres.length > 0 && (
                <div>
                  <label className="text-gray-400 text-sm mb-3 block font-medium">Style</label>
                  <div className="flex flex-wrap gap-2">
                    {allGenres.map((genre) => {
                      const active = filters.genres.includes(genre);
                      return (
                        <button
                          key={genre}
                          onClick={() => setFilters({
                            ...filters,
                            genres: active ? filters.genres.filter((g) => g !== genre) : [...filters.genres, genre],
                          })}
                          className={`py-1.5 px-3 rounded-full text-sm font-medium transition-all ${
                            active ? 'bg-[#6366f1] text-white' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'
                          }`}
                        >
                          {genre}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-[#2a2a2a]">
                <p className="text-gray-500 text-sm">
                  {filteredItems.length} article{filteredItems.length !== 1 ? 's' : ''} trouvé{filteredItems.length !== 1 ? 's' : ''}
                </p>
                <button
                  onClick={() => setFilters(EMPTY_MARKETPLACE_FILTERS)}
                  className="text-[#6366f1] text-sm font-medium hover:underline"
                >
                  Réinitialiser
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            <p className="text-gray-500 text-sm">Chargement...</p>
          ) : filteredItems.length === 0 ? (
            <EmptyState
              icon={Music4}
              title="Aucun article pour le moment"
              description="Reviens plus tard ou publie le premier sample pack !"
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredItems.map((item) => renderItemCard(item, { showBuy: true }))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'purchases' && (
        purchases.length === 0 ? (
          <EmptyState
            icon={Download}
            title="Aucun achat pour le moment"
            description="Les sample packs et instrus que tu achètes apparaissent ici, toujours téléchargeables."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {purchases.map((p) => renderItemCard(p.item, { showBuy: true }))}
          </div>
        )
      )}

      {activeTab === 'sell' && (
        <div className="space-y-6">
          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a] flex items-center gap-6">
            <div className="w-12 h-12 bg-[#6366f1]/20 rounded-xl flex items-center justify-center">
              <Wallet className="w-6 h-6 text-[#6366f1]" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Solde disponible</p>
              <p className="text-white text-2xl font-bold">{walletBalance.toFixed(2)}€</p>
            </div>
            <div className="text-gray-500 text-sm ml-auto text-right">
              <p>{salesCount} vente{salesCount !== 1 ? 's' : ''}</p>
              <p>Commission plateforme {(MARKETPLACE_COMMISSION_RATE * 100).toFixed(0)}%</p>
            </div>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a]">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#6366f1]" />
              Publier un article
            </h2>

            {publishError && (
              <p className="text-red-400 text-sm mb-3">{publishError}</p>
            )}

            <div className="space-y-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Titre (ex: Trap Drums Vol.1)"
                className="w-full bg-[#2a2a2a] text-white rounded-lg p-3 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
              />
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Description (optionnel)"
                className="w-full bg-[#2a2a2a] text-white rounded-lg p-3 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm min-h-[80px]"
              />
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as 'sample_pack' | 'instru')}
                  className="bg-[#2a2a2a] text-white rounded-lg p-3 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Prix (€)"
                  className="w-32 bg-[#2a2a2a] text-white rounded-lg p-3 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
                />
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={newBpm}
                  onChange={(e) => setNewBpm(e.target.value)}
                  placeholder="BPM (optionnel)"
                  className="w-36 bg-[#2a2a2a] text-white rounded-lg p-3 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
                />
                <select
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="bg-[#2a2a2a] text-white rounded-lg p-3 border border-[#3a3a3a] focus:border-[#6366f1] focus:outline-none text-sm"
                >
                  <option value="">Tonalité (optionnel)</option>
                  {MUSICAL_KEYS.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm px-3 py-3 rounded-lg bg-[#2a2a2a] text-gray-300 hover:text-white cursor-pointer border border-[#3a3a3a]">
                  <Upload className="w-4 h-4" />
                  {newFile ? newFile.name : 'Choisir un fichier audio'}
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => setNewFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <label className="text-gray-400 text-sm mb-2 block">
                  Styles {newGenres.length > 0 && <span className="text-[#6366f1]">({newGenres.length} sélectionné{newGenres.length !== 1 ? 's' : ''})</span>}
                </label>
                <div className="max-h-56 overflow-y-auto pr-1 space-y-3 bg-[#2a2a2a] rounded-lg p-3 border border-[#3a3a3a]">
                  {MUSIC_GENRES.map((cat) => (
                    <div key={cat.category}>
                      <p className="text-gray-500 text-xs font-medium mb-1.5">{cat.category}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.genres.map((g) => {
                          const active = newGenres.includes(g);
                          return (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setNewGenres(active ? newGenres.filter((x) => x !== g) : [...newGenres, g])}
                              className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                                active ? 'bg-[#6366f1] text-white' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
                              }`}
                            >
                              {g}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className="bg-[#6366f1] text-white px-5 py-3 rounded-xl font-medium hover:bg-[#5558e3] transition-colors disabled:opacity-50"
              >
                {isPublishing ? 'Publication...' : 'Publier'}
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-4">Mes annonces</h2>
            {myListings.length === 0 ? (
              <EmptyState icon={ShoppingBag} title="Aucune annonce publiée" size="sm" />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {myListings.map((item) => (
                  <div key={item.id} className="relative">
                    {renderItemCard(item)}
                    <button
                      onClick={() => handleDeleteListing(item.id)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500/80 transition-colors"
                      title="Retirer cette annonce"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
