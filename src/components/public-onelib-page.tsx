'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Music2, ExternalLink, Music, Youtube, Apple, Disc3, Disc, ListMusic, Play, Pause, Building2 } from 'lucide-react';
import OnelibShareImageButton from './onelib-share-image-button';
import PublicTrackPlayer from './public-track-player';
import SyncedLyrics, { LyricLine } from './synced-lyrics';
import { isSafeHttpUrl } from '@/lib/url-safety';

interface PublicCollaborator {
  name: string;
  role: string;
  sharePercent: number | null;
  user: { id: string; name: string; role: string; studios: { id: string }[] } | null;
}

const ROLE_LABELS: Record<string, string> = {
  compositeur: 'Compositeur',
  auteur: 'Auteur',
  featuring: 'Featuring',
  producteur: 'Producteur',
  ingenieur_son: 'Ingénieur du son',
};

function collaboratorProfileHref(c: PublicCollaborator): string | null {
  if (!c.user) return null;
  if (c.user.role === 'studio_owner') {
    const studioId = c.user.studios[0]?.id;
    return studioId ? `/studio/${studioId}` : null;
  }
  return `/artiste/${c.user.id}`;
}

// Crédit automatique du studio ayant travaillé le morceau (Track.studioId,
// lié à une réservation) - distinct des collaborateurs manuels du split
// sheet : pas de part de royalties, juste l'attribution "enregistré chez".
function StudioCredit({ studio }: { studio: { id: string; name: string; location: string } | null | undefined }) {
  if (!studio) return null;
  return (
    <a
      href={`/studio/${studio.id}`}
      className="flex items-center gap-1.5 text-sm text-gray-300 hover:underline w-fit"
    >
      <Building2 className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
      Enregistré chez <span className="font-medium">{studio.name}</span>
    </a>
  );
}

function CollaboratorCredits({ collaborators }: { collaborators: PublicCollaborator[] }) {
  if (collaborators.length === 0) return null;
  return (
    <div className="w-full mt-4 space-y-1.5 text-left">
      {collaborators.map((c, i) => {
        const href = collaboratorProfileHref(c);
        const label = (
          <span className="text-gray-300 text-sm font-medium">{c.name}</span>
        );
        return (
          <div key={i} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-1.5 min-w-0">
              {href ? (
                <a href={href} className="hover:underline">{label}</a>
              ) : label}
              <span className="text-gray-500 text-xs flex-shrink-0">— {ROLE_LABELS[c.role] || c.role}</span>
            </span>
            {c.sharePercent !== null && (
              <span className="text-gray-500 text-xs flex-shrink-0">{c.sharePercent}%</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface PublicTrackLinks {
  title: string;
  artist: string;
  genre?: string | null;
  coverUrl: string | null;
  spotifyUrl: string | null;
  youtubeUrl: string | null;
  appleMusicUrl: string | null;
  deezerUrl: string | null;
  normalizationStatus?: string;
  normalizedLufs?: number | null;
  normalizedLra?: number | null;
  normalizedTruePeak?: number | null;
  previewAudioUrl?: string | null;
  audioUrl?: string | null;
  duration?: number | null;
  waveformPeaks?: string | null;
  studio?: { id: string; name: string; location: string } | null;
  lyrics?: { syncedLines: string | null } | null;
}

interface PublicRelease {
  slug: string;
  description: string | null;
  soundcloudUrl: string | null;
  coverUrl: string | null;
  views: number;
  publishedAt: string | null;
  distributionStatus?: string;
  track: PublicTrackLinks;
  collaborators: PublicCollaborator[];
}

interface ScheduledPreview {
  slug: string;
  title: string;
  artist: string;
  coverUrl: string | null;
}

interface PublicCollectionTrackEntry {
  track: PublicTrackLinks;
}

interface PublicCollection {
  slug: string;
  title: string;
  kind: string; // album, playlist
  description: string | null;
  coverUrl: string | null;
  views: number;
  publishedAt: string | null;
  tracks: PublicCollectionTrackEntry[];
  collaborators: PublicCollaborator[];
}

interface PublicOnelibPageProps {
  slug: string;
  onBack?: () => void;
}

const PLATFORM_META = [
  { key: 'spotifyUrl', label: 'Spotify', icon: Music, color: '#1DB954' },
  { key: 'appleMusicUrl', label: 'Apple Music', icon: Apple, color: '#FA57C1' },
  { key: 'youtubeUrl', label: 'YouTube', icon: Youtube, color: '#FF0000' },
  { key: 'deezerUrl', label: 'Deezer', icon: Disc3, color: '#A238FF' },
] as const;

function TrackPlatformLinks({ track }: { track: PublicTrackLinks }) {
  const links = PLATFORM_META.filter(p => !!track[p.key]);
  if (links.length === 0) return null;
  return (
    <div className="flex items-center gap-2 mt-1">
      {links.map(p => (
        <a
          key={p.key}
          href={track[p.key] as string}
          target="_blank"
          rel="noopener noreferrer"
          title={p.label}
          className="text-gray-500 hover:text-gray-300 transition-colors"
        >
          <p.icon className="w-4 h-4" style={{ color: p.color }} />
        </a>
      ))}
    </div>
  );
}

export default function PublicOnelibPage({ slug, onBack }: PublicOnelibPageProps) {
  const [type, setType] = useState<'release' | 'collection' | null>(null);
  const [release, setRelease] = useState<PublicRelease | null>(null);
  const [collection, setCollection] = useState<PublicCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [scheduledAt, setScheduledAt] = useState<string | null>(null);
  const [scheduledPreview, setScheduledPreview] = useState<ScheduledPreview | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement>(null);
  const [playingTrackIndex, setPlayingTrackIndex] = useState<number | null>(null);
  const collectionAudioRef = useRef<HTMLAudioElement>(null);
  const [playerTime, setPlayerTime] = useState(0);
  const [lyricsSeek, setLyricsSeek] = useState<number | undefined>(undefined);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/onelib/public/${slug}`);
        const data = await res.json();
        if (res.ok) {
          setType(data.type);
          if (data.type === 'release') setRelease(data.release);
          else setCollection(data.collection);
        } else {
          setNotFound(true);
          setScheduledAt(data.scheduledAt || null);
          setScheduledPreview(data.preview || null);
        }
      } catch {
        setNotFound(true);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [slug]);

  if (isLoading) {
    return <div className="min-h-screen bg-[#121212] p-6" />;
  }

  if (notFound || (!release && !collection)) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-6">
        <div className="text-center">
          {scheduledPreview?.coverUrl ? (
            <div className="w-32 h-32 rounded-2xl overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a] mx-auto mb-4">
              <img src={scheduledPreview.coverUrl} alt={scheduledPreview.title} className="w-full h-full object-cover" />
            </div>
          ) : (
            <Music2 className="w-14 h-14 text-gray-600 mx-auto mb-4" />
          )}
          {scheduledAt ? (
            <>
              {scheduledPreview && (
                <>
                  <p className="text-white font-semibold">{scheduledPreview.title}</p>
                  <p className="text-gray-500 text-sm mb-2">{scheduledPreview.artist}</p>
                </>
              )}
              <p className="text-white text-lg font-semibold">Bientôt disponible</p>
              <p className="text-gray-500 text-sm mt-1">
                Cette sortie sera en ligne le {new Date(scheduledAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                {' '}à {new Date(scheduledAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
              {scheduledPreview && (
                <div className="mt-4 flex justify-center">
                  <OnelibShareImageButton
                    variant="teaser"
                    qrEndpoint={`/api/onelib/public/${scheduledPreview.slug}/qrcode`}
                    title={scheduledPreview.title}
                    artistName={scheduledPreview.artist}
                    coverUrl={scheduledPreview.coverUrl}
                    scheduledAt={scheduledAt}
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-white text-lg font-semibold">Cette sortie n&apos;est pas disponible</p>
              <p className="text-gray-500 text-sm mt-1">Le lien est invalide ou le contenu n&apos;a pas encore été publié</p>
            </>
          )}
          {onBack && (
            <button onClick={onBack} className="mt-4 text-[#6366f1] hover:text-[#818cf8] text-sm">
              Retour à Studiolib
            </button>
          )}
        </div>
      </div>
    );
  }

  const BackButton = onBack ? (
    <div className="p-4">
      <button
        onClick={onBack}
        className="flex items-center gap-2 bg-[#1a1a1a] text-white px-4 py-2 rounded-xl hover:bg-[#2a2a2a] transition-colors border border-[#2a2a2a]"
      >
        <ArrowLeft className="w-4 h-4" /> Retour
      </button>
    </div>
  ) : null;

  // ─── Collection (album / playlist) ───
  if (type === 'collection' && collection) {
    return (
      <div className="min-h-screen bg-[#121212]">
        {BackButton}
        <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center text-center">
          <div className="w-56 h-56 rounded-2xl overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a] mb-6 flex-shrink-0">
            {collection.coverUrl ? (
              <img src={collection.coverUrl} alt={collection.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {collection.kind === 'album' ? (
                  <Disc className="w-16 h-16 text-gray-600" />
                ) : (
                  <ListMusic className="w-16 h-16 text-gray-600" />
                )}
              </div>
            )}
          </div>

          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#6366f1]/15 text-[#818cf8] mb-2">
            {collection.kind === 'album' ? 'Album' : 'Playlist'}
          </span>
          <h1 className="text-2xl font-bold text-white">{collection.title}</h1>
          <p className="text-gray-400 mt-1">{collection.tracks.length} titre{collection.tracks.length > 1 ? 's' : ''}</p>
          <CollaboratorCredits collaborators={collection.collaborators} />

          {collection.description && (
            <p className="text-gray-300 text-sm mt-4 leading-relaxed">{collection.description}</p>
          )}

          <div className="w-full mt-8 space-y-2 text-left">
            {collection.tracks.map((entry, i) => {
              const isPlaying = playingTrackIndex === i;
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-3 bg-[#1a1a1a] border rounded-xl px-4 py-3 transition-colors ${
                    isPlaying ? 'border-[#6366f1]' : 'border-[#2a2a2a]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {entry.track.audioUrl ? (
                      <button
                        onClick={() => {
                          const audio = collectionAudioRef.current;
                          if (!audio) return;
                          if (isPlaying) {
                            audio.pause();
                            setPlayingTrackIndex(null);
                          } else {
                            audio.src = entry.track.audioUrl as string;
                            audio.play();
                            setPlayingTrackIndex(i);
                          }
                        }}
                        className="w-7 h-7 rounded-full bg-[#6366f1] flex items-center justify-center text-white flex-shrink-0 hover:bg-[#5558e3] transition-colors"
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                      </button>
                    ) : (
                      <span className="text-gray-600 text-sm w-7 text-center flex-shrink-0">{i + 1}</span>
                    )}
                    <div className="min-w-0">
                      <p className="text-white text-sm truncate font-track-title">{entry.track.title}</p>
                      <p className="text-gray-500 text-xs truncate font-track-artist">{entry.track.artist}</p>
                    </div>
                  </div>
                  <TrackPlatformLinks track={entry.track} />
                </div>
              );
            })}
          </div>

          <audio
            ref={collectionAudioRef}
            onEnded={() => setPlayingTrackIndex(null)}
          />

          <p className="text-gray-600 text-xs mt-10">Propulsé par Studiolib</p>
        </div>
      </div>
    );
  }

  // ─── Release (track unique) ───
  const { track } = release!;
  const cover = release!.coverUrl || track.coverUrl;

  const platforms = [
    { key: 'spotify', label: 'Spotify', url: track.spotifyUrl, icon: Music, color: '#1DB954' },
    { key: 'apple', label: 'Apple Music', url: track.appleMusicUrl, icon: Apple, color: '#FA57C1' },
    { key: 'youtube', label: 'YouTube', url: track.youtubeUrl, icon: Youtube, color: '#FF0000' },
    { key: 'deezer', label: 'Deezer', url: track.deezerUrl, icon: Disc3, color: '#A238FF' },
    { key: 'soundcloud', label: 'SoundCloud', url: release!.soundcloudUrl, icon: Music2, color: '#FF7700' },
  ].filter(p => !!p.url && isSafeHttpUrl(p.url));

  let lyricLines: LyricLine[] = [];
  if (track.lyrics?.syncedLines) {
    try {
      const parsed = JSON.parse(track.lyrics.syncedLines);
      if (Array.isArray(parsed)) lyricLines = parsed;
    } catch {
      // Données corrompues : pas de paroles affichées
    }
  }

  return (
    <div className="min-h-screen bg-[#121212]">
      {BackButton}

      <div className="max-w-md mx-auto px-4 py-8 flex flex-col items-center text-center">
        <div className="w-56 h-56 rounded-2xl overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a] mb-6 flex-shrink-0">
          {cover ? (
            <img src={cover} alt={track.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music2 className="w-16 h-16 text-gray-600" />
            </div>
          )}
        </div>

        <h1 className="text-2xl text-white font-track-title">{track.title}</h1>
        <p className="text-gray-400 mt-1 font-track-artist">{track.artist}{track.genre ? ` • ${track.genre}` : ''}</p>
        <div className="mt-3">
          <StudioCredit studio={track.studio} />
        </div>
        <CollaboratorCredits collaborators={release!.collaborators} />

        {release!.description && (
          <p className="text-gray-300 text-sm mt-4 leading-relaxed">{release!.description}</p>
        )}

        {track.audioUrl && (
          <div className="w-full mt-6">
            <PublicTrackPlayer
              audioUrl={track.audioUrl}
              duration={track.duration}
              waveformPeaks={track.waveformPeaks}
              onTimeUpdate={setPlayerTime}
              seekTo={lyricsSeek}
            />
          </div>
        )}

        {lyricLines.length > 0 && (
          <SyncedLyrics
            lines={lyricLines}
            currentTime={playerTime}
            onSeek={(time) => setLyricsSeek(time)}
          />
        )}

        {track.normalizationStatus === 'done' && track.previewAudioUrl && (
          <div className="w-full mt-6 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (!previewAudioRef.current) return;
                  if (isPreviewPlaying) {
                    previewAudioRef.current.pause();
                    setIsPreviewPlaying(false);
                  } else {
                    previewAudioRef.current.play();
                    setIsPreviewPlaying(true);
                  }
                }}
                className="w-11 h-11 rounded-full bg-[#6366f1] flex items-center justify-center text-white flex-shrink-0"
              >
                {isPreviewPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <div className="text-left">
                <p className="text-white text-sm font-medium">Aperçu 30s (streaming)</p>
                <p className="text-gray-500 text-xs">Ce que tu entendras réellement une fois en ligne</p>
              </div>
            </div>
            <audio
              ref={previewAudioRef}
              src={track.previewAudioUrl || undefined}
              onEnded={() => setIsPreviewPlaying(false)}
            />
          </div>
        )}

        <div className="w-full mt-8 space-y-3">
          {platforms.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune plateforme de diffusion renseignée pour le moment</p>
          ) : (
            platforms.map((p) => (
              <a
                key={p.key}
                href={p.url as string}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl px-5 py-4 hover:border-[#3a3a3a] transition-colors group"
              >
                <span className="flex items-center gap-3">
                  <p.icon className="w-5 h-5" style={{ color: p.color }} />
                  <span className="text-white font-medium">Écouter sur {p.label}</span>
                </span>
                <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" />
              </a>
            ))
          )}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <OnelibShareImageButton
            variant="live"
            qrEndpoint={`/api/onelib/public/${release!.slug}/qrcode`}
            title={track.title}
            artistName={track.artist}
            coverUrl={cover}
            distributionLive={release!.distributionStatus === 'live'}
          />
          {release!.collaborators.length > 0 && (
            <OnelibShareImageButton
              variant="team"
              qrEndpoint={`/api/onelib/public/${release!.slug}/qrcode`}
              title={track.title}
              artistName={track.artist}
              coverUrl={cover}
              collaborators={release!.collaborators.map(c => ({ name: c.name, role: c.role }))}
            />
          )}
        </div>

        <p className="text-gray-600 text-xs mt-10">Propulsé par Studiolib</p>
      </div>
    </div>
  );
}
