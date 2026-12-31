'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import EmptyState from './ui/empty-state';
import { renderShareImage, type ShareImageVariant } from './onelib-share-image-button';
import {
  Package, Link2, Check, Download, CheckCircle2, Clock, PenLine, PenSquare,
  Disc, ListMusic, ExternalLink, Loader2, ImageOff,
} from 'lucide-react';

interface KitCollaborator {
  name: string;
  role: string;
}

interface KitRelease {
  id: string;
  slug: string;
  status: string; // draft, scheduled, published
  scheduledAt: string | null;
  coverUrl: string | null;
  views: number;
  distributionStatus: string;
  collaborators: KitCollaborator[];
  track: { title: string; artist: string; coverUrl: string | null };
}

interface KitCollection {
  id: string;
  slug: string;
  kind: string; // album, playlist
  status: string; // draft, scheduled, published
  title: string;
  coverUrl: string | null;
  tracks: { track: { coverUrl: string | null } }[];
}

const SHARE_VARIANTS: { variant: ShareImageVariant; label: string }[] = [
  { variant: 'teaser', label: 'Bientôt dispo' },
  { variant: 'live', label: 'Partage' },
  { variant: 'team', label: 'Équipe' },
];

function StatusBadge({ status }: { status: string }) {
  if (status === 'published') {
    return (
      <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-green-500/15 text-green-400 flex-shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" /> Publiée
      </span>
    );
  }
  if (status === 'scheduled') {
    return (
      <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 flex-shrink-0">
        <Clock className="w-3.5 h-3.5" /> Programmée
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-gray-500/15 text-gray-400 flex-shrink-0">
      <PenLine className="w-3.5 h-3.5" /> Brouillon
    </span>
  );
}

function ThumbBlock({ label, src, loading, downloadName }: { label: string; src: string | null | undefined; loading: boolean; downloadName: string }) {
  return (
    <div className="bg-[#121212] rounded-xl border border-[#2a2a2a] p-2 flex flex-col items-center gap-2">
      <div className="w-full aspect-square rounded-lg bg-[#2a2a2a] overflow-hidden flex items-center justify-center">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={label} className="w-full h-full object-cover" />
        ) : loading ? (
          <Loader2 className="w-5 h-5 text-gray-500 animate-spin" />
        ) : (
          <ImageOff className="w-5 h-5 text-gray-600" />
        )}
      </div>
      <p className="text-gray-500 text-[11px] text-center leading-tight">{label}</p>
      {src && (
        <a href={src} download={downloadName} className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-white transition-colors">
          <Download className="w-3 h-3" /> Télécharger
        </a>
      )}
    </div>
  );
}

// Boîte "lien smart link" en lecture seule, identique à celle de la page
// Onelib (copier + voir si publiée), réutilisée ici pour sorties et collections.
function SmartLinkRow({ url, published }: { url: string; published: boolean }) {
  const [copySuccess, setCopySuccess] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      // best effort : rien à signaler si le presse-papier est indisponible
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap bg-[#121212] rounded-xl p-3 border border-[#2a2a2a] mt-4">
      <Link2 className="w-4 h-4 text-gray-500 flex-shrink-0" />
      <input
        readOnly
        value={url}
        className="flex-1 min-w-0 bg-transparent text-gray-300 text-sm outline-none truncate"
      />
      {published && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-[#2a2a2a] text-white hover:bg-[#3a3a3a] transition-colors flex-shrink-0"
        >
          <ExternalLink className="w-4 h-4" />
          Voir
        </a>
      )}
      <button
        onClick={copyLink}
        className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-[#2a2a2a] text-white hover:bg-[#3a3a3a] transition-colors flex-shrink-0"
      >
        {copySuccess ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
        {copySuccess ? 'Copié !' : 'Copier'}
      </button>
    </div>
  );
}

async function downloadKitFile(kitEndpoint: string, filename: string) {
  const res = await fetch(kitEndpoint);
  if (!res.ok) return false;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

function ReleaseKitCard({ release, accentColor, onEdit }: { release: KitRelease; accentColor: string; onEdit: () => void }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Partial<Record<ShareImageVariant, string>>>({});
  const [loadingThumbs, setLoadingThumbs] = useState(true);
  const [isDownloadingKit, setIsDownloadingKit] = useState(false);

  const smartLinkUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/?public=onelib&slug=${release.slug}`;
  const cover = release.coverUrl || release.track.coverUrl;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/onelib/releases/${release.id}/qrcode`);
        const data = await res.json();
        if (cancelled || !res.ok) return;
        setQrDataUrl(data.dataUrl);

        const results = await Promise.all(
          SHARE_VARIANTS.map(({ variant }) =>
            renderShareImage({
              variant,
              title: release.track.title,
              artistName: release.track.artist,
              coverUrl: cover,
              qrDataUrl: data.dataUrl,
              accentColor,
              scheduledAt: release.scheduledAt,
              onAllPlatforms: release.distributionStatus === 'live',
              collaborators: release.collaborators.map((c) => ({ name: c.name, role: c.role })),
            }).catch(() => null)
          )
        );
        if (cancelled) return;
        const map: Partial<Record<ShareImageVariant, string>> = {};
        SHARE_VARIANTS.forEach(({ variant }, i) => {
          if (results[i]) map[variant] = results[i] as string;
        });
        setThumbs(map);
      } finally {
        if (!cancelled) setLoadingThumbs(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [release.id]);

  const downloadKit = async () => {
    setIsDownloadingKit(true);
    try {
      await downloadKitFile(`/api/onelib/releases/${release.id}/kit`, `onelib-kit-${release.slug}.zip`);
    } finally {
      setIsDownloadingKit(false);
    }
  };

  return (
    <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5">
      <div className="flex items-start gap-4 flex-wrap">
        <div className="w-16 h-16 rounded-xl bg-[#2a2a2a] overflow-hidden flex-shrink-0">
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={release.track.title} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="flex-1 min-w-[180px]">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-white font-semibold">{release.track.title}</h3>
            <StatusBadge status={release.status} />
          </div>
          <p className="text-gray-500 text-sm">
            {release.track.artist} · {release.views} vue{release.views > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={onEdit}
          className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl bg-[#2a2a2a] text-white hover:bg-[#3a3a3a] transition-colors flex-shrink-0"
        >
          <PenSquare className="w-4 h-4" /> Modifier
        </button>
      </div>

      <SmartLinkRow url={smartLinkUrl} published={release.status === 'published'} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        <ThumbBlock label="QR code" src={qrDataUrl} loading={!qrDataUrl} downloadName={`onelib-${release.slug}-qr.png`} />
        {SHARE_VARIANTS.map(({ variant, label }) => (
          <ThumbBlock
            key={variant}
            label={label}
            src={thumbs[variant]}
            loading={loadingThumbs}
            downloadName={`onelib-${release.slug}-${variant}.png`}
          />
        ))}
      </div>

      <button
        onClick={downloadKit}
        disabled={isDownloadingKit}
        className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-lg bg-[#2a2a2a] text-white hover:bg-[#3a3a3a] transition-colors disabled:opacity-50 mt-4"
      >
        <Package className="w-4 h-4" />
        {isDownloadingKit ? 'Préparation...' : 'Télécharger le kit de distribution'}
      </button>
    </div>
  );
}

function CollectionKitCard({ collection, onEdit }: { collection: KitCollection; onEdit: () => void }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isDownloadingKit, setIsDownloadingKit] = useState(false);

  const smartLinkUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/?public=onelib&slug=${collection.slug}`;
  const cover = collection.coverUrl || collection.tracks[0]?.track.coverUrl || null;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/onelib/collections/${collection.id}/qrcode`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setQrDataUrl(data.dataUrl || null);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [collection.id]);

  const downloadKit = async () => {
    setIsDownloadingKit(true);
    try {
      await downloadKitFile(`/api/onelib/collections/${collection.id}/kit`, `onelib-kit-${collection.slug}.zip`);
    } finally {
      setIsDownloadingKit(false);
    }
  };

  return (
    <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5">
      <div className="flex items-start gap-4 flex-wrap">
        <div className="w-16 h-16 rounded-xl bg-[#2a2a2a] overflow-hidden flex-shrink-0">
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={collection.title} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="flex-1 min-w-[180px]">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-[#6366f1]/15 text-[#818cf8] flex-shrink-0">
              {collection.kind === 'album' ? <Disc className="w-3 h-3" /> : <ListMusic className="w-3 h-3" />}
              {collection.kind === 'album' ? 'Album' : 'Playlist'}
            </span>
            <h3 className="text-white font-semibold">{collection.title}</h3>
            <StatusBadge status={collection.status} />
          </div>
          <p className="text-gray-500 text-sm">
            {collection.tracks.length} titre{collection.tracks.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={onEdit}
          className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl bg-[#2a2a2a] text-white hover:bg-[#3a3a3a] transition-colors flex-shrink-0"
        >
          <PenSquare className="w-4 h-4" /> Modifier
        </button>
      </div>

      <SmartLinkRow url={smartLinkUrl} published={collection.status === 'published'} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        <ThumbBlock label="QR code" src={qrDataUrl} loading={!qrDataUrl} downloadName={`onelib-${collection.slug}-qr.png`} />
      </div>

      <button
        onClick={downloadKit}
        disabled={isDownloadingKit}
        className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-lg bg-[#2a2a2a] text-white hover:bg-[#3a3a3a] transition-colors disabled:opacity-50 mt-4"
      >
        <Package className="w-4 h-4" />
        {isDownloadingKit ? 'Préparation...' : 'Télécharger le kit de distribution'}
      </button>
    </div>
  );
}

export default function OnelibKitPage() {
  const user = useAppStore((state) => state.user);
  const setCurrentPage = useAppStore((state) => state.setCurrentPage);
  const setPendingOnelibReleaseId = useAppStore((state) => state.setPendingOnelibReleaseId);
  const setPendingOnelibCollectionId = useAppStore((state) => state.setPendingOnelibCollectionId);
  const [releases, setReleases] = useState<KitRelease[]>([]);
  const [collections, setCollections] = useState<KitCollection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const accentColor = user?.role === 'studio_owner' ? '#f59e0b' : '#6366f1';

  useEffect(() => {
    (async () => {
      try {
        const [releasesRes, collectionsRes] = await Promise.all([
          fetch('/api/onelib/releases'),
          fetch('/api/onelib/collections'),
        ]);
        const releasesData = await releasesRes.json();
        const collectionsData = await collectionsRes.json();
        setReleases(releasesData.releases || []);
        setCollections(collectionsData.collections || []);
      } catch {
        // best effort : la page reste vide, l'utilisateur peut retourner sur Onelib
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const editRelease = (id: string) => {
    setPendingOnelibReleaseId(id);
    setCurrentPage('onelib');
  };
  const editCollection = (id: string) => {
    setPendingOnelibCollectionId(id);
    setCurrentPage('onelib');
  };

  if (isLoading) {
    return <div className="p-6 lg:p-8 text-gray-500">Chargement...</div>;
  }

  if (releases.length === 0 && collections.length === 0) {
    return (
      <div className="p-6 lg:p-8">
        <EmptyState
          icon={Package}
          title="Aucune sortie pour l'instant"
          description="Une fois une sortie publiée sur Onelib, tu retrouveras ici son lien, son QR code, ses visuels de partage et son kit de distribution, réunis en un coup d'œil."
          action={{ label: 'Aller sur Onelib', onClick: () => setCurrentPage('onelib') }}
        />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-white flex items-center gap-3">
          <Package className="w-7 h-7" style={{ color: accentColor }} />
          Kit artiste
        </h1>
        <p className="text-gray-400 mt-1">
          Tes liens, QR codes, visuels de partage et kits de distribution, réunis en lecture seule.
          Utilise « Modifier » pour changer quoi que ce soit sur Onelib.
        </p>
      </div>

      {releases.length > 0 && (
        <div className="mb-8">
          <h2 className="text-white font-semibold mb-4">Sorties</h2>
          <div className="space-y-4">
            {releases.map((release) => (
              <ReleaseKitCard
                key={release.id}
                release={release}
                accentColor={accentColor}
                onEdit={() => editRelease(release.id)}
              />
            ))}
          </div>
        </div>
      )}

      {collections.length > 0 && (
        <div>
          <h2 className="text-white font-semibold mb-4">Albums & playlists</h2>
          <div className="space-y-4">
            {collections.map((collection) => (
              <CollectionKitCard
                key={collection.id}
                collection={collection}
                onEdit={() => editCollection(collection.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
