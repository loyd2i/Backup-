'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Play, Pause, Music, SkipForward, RotateCcw, Check } from 'lucide-react';

interface SyncableTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl?: string | null;
  duration?: number | null;
}

interface TextItem {
  id: string;
  title: string;
  artist: string;
  content?: string | null;
  trackId?: string | null;
  syncedLines?: string | null;
}

interface LyricLine {
  time: number | null;
  text: string;
}

interface LyricsSyncEditorProps {
  text: TextItem;
  tracks: SyncableTrack[];
  onClose: () => void;
  onSaved: () => void;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Éditeur de paroles synchronisées (style karaoké) : l'artiste écoute un de
// ses morceaux terminés et tape une touche au moment où chaque ligne doit
// apparaître. Le résultat est envoyé à Onelib pour le défilement karaoké
// sur la page publique du morceau.
export default function LyricsSyncEditor({ text, tracks, onClose, onSaved }: LyricsSyncEditorProps) {
  const syncableTracks = useMemo(() => tracks.filter(t => !!t.audioUrl), [tracks]);
  const [trackId, setTrackId] = useState(text.trackId || syncableTracks[0]?.id || '');
  const track = syncableTracks.find(t => t.id === trackId);

  const initialLines = useMemo<LyricLine[]>(() => {
    const rawLines = (text.content || '').split('\n').map(l => l.trim()).filter(Boolean);
    let saved: LyricLine[] = [];
    if (text.syncedLines) {
      try {
        const parsed = JSON.parse(text.syncedLines);
        if (Array.isArray(parsed)) saved = parsed;
      } catch {
        // paroles jamais synchronisées ou données corrompues - on repart du texte brut
      }
    }
    return rawLines.map((line, i) => ({ text: line, time: saved[i]?.text === line ? saved[i].time : null }));
  }, [text]);

  const [lines, setLines] = useState<LyricLine[]>(initialLines);
  const [activeLine, setActiveLine] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const allSynced = lines.length > 0 && lines.every(l => l.time !== null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        stampActiveLine();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLine, currentTime]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  const stampActiveLine = () => {
    if (activeLine >= lines.length) return;
    setLines(prev => prev.map((l, i) => (i === activeLine ? { ...l, time: currentTime } : l)));
    setActiveLine(prev => Math.min(prev + 1, lines.length));
  };

  const resetSync = () => {
    setLines(prev => prev.map(l => ({ ...l, time: null })));
    setActiveLine(0);
  };

  const jumpToLine = (index: number) => {
    const line = lines[index];
    if (line.time === null || !audioRef.current) return;
    audioRef.current.currentTime = line.time;
    setCurrentTime(line.time);
    setActiveLine(index);
  };

  const handleSave = async () => {
    if (!trackId) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/texts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: text.id,
          trackId,
          syncedLines: JSON.stringify(lines.filter(l => l.time !== null)),
        }),
      });
      if (res.ok) onSaved();
    } catch (error) {
      console.error('Error saving synced lyrics:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-[#2a2a2a]">
        <div className="flex items-center justify-between p-6 border-b border-[#2a2a2a]">
          <div>
            <h2 className="text-xl font-bold text-white">Synchroniser les paroles</h2>
            <p className="text-gray-500 text-sm mt-1">{text.artist} — {text.title}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#2a2a2a] rounded-lg">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {syncableTracks.length === 0 ? (
            <p className="text-gray-400 text-sm">
              Aucun morceau avec un fichier audio n'est disponible. Termine d'abord un morceau dans Créations pour pouvoir y synchroniser ce texte.
            </p>
          ) : (
            <>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Morceau à synchroniser</label>
                <select
                  value={trackId}
                  onChange={(e) => { setTrackId(e.target.value); resetSync(); }}
                  className="w-full bg-[#2a2a2a] text-white rounded-lg p-2.5 border border-[#3a3a3a] focus:outline-none focus:border-[#6366f1] text-sm"
                >
                  {syncableTracks.map(t => (
                    <option key={t.id} value={t.id}>{t.artist} — {t.title}</option>
                  ))}
                </select>
              </div>

              {track?.audioUrl && (
                <div className="bg-[#121212] border border-[#2a2a2a] rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={togglePlay}
                      className="w-11 h-11 rounded-full bg-[#6366f1] flex items-center justify-center text-white flex-shrink-0 hover:bg-[#5558e3] transition-colors"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                    <p className="text-gray-400 text-sm flex-1">
                      {formatTime(currentTime)} / {formatTime(track.duration || 0)}
                    </p>
                    <button
                      onClick={stampActiveLine}
                      disabled={activeLine >= lines.length}
                      className="flex items-center gap-1.5 px-3 py-2 bg-[#2a2a2a] hover:bg-[#3a3a3a] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
                      title="Caler la ligne en cours (ou barre espace)"
                    >
                      <SkipForward className="w-4 h-4" />
                      Ligne suivante
                    </button>
                    <button
                      onClick={resetSync}
                      className="p-2 hover:bg-[#2a2a2a] rounded-lg text-gray-400 hover:text-white"
                      title="Recommencer la synchronisation"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                  <audio
                    ref={audioRef}
                    src={track.audioUrl}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onEnded={() => setIsPlaying(false)}
                  />
                </div>
              )}

              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">
                  Écoute et appuie sur « Ligne suivante » (ou espace) au moment où chaque ligne doit apparaître
                </p>
                <div className="space-y-1.5 max-h-72 overflow-y-auto">
                  {lines.map((line, i) => (
                    <button
                      key={i}
                      onClick={() => jumpToLine(i)}
                      disabled={line.time === null}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-3 ${
                        i === activeLine
                          ? 'bg-[#6366f1]/20 text-white border border-[#6366f1]/40'
                          : line.time !== null
                            ? 'text-gray-300 hover:bg-[#2a2a2a] cursor-pointer'
                            : 'text-gray-500 cursor-default'
                      }`}
                    >
                      <span className="text-xs text-gray-500 w-10 flex-shrink-0 tabular-nums">
                        {line.time !== null ? formatTime(line.time) : '--:--'}
                      </span>
                      <span className="flex-1">{line.text}</span>
                      {line.time !== null && <Check className="w-3.5 h-3.5 text-[#6366f1] flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-6 border-t border-[#2a2a2a] flex items-center justify-between gap-3">
          <p className="text-gray-500 text-xs">
            {allSynced ? 'Toutes les lignes sont calées.' : `${lines.filter(l => l.time !== null).length}/${lines.length} lignes calées`}
          </p>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white text-sm rounded-lg transition-colors">
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={!trackId || isSaving || lines.every(l => l.time === null)}
              className="flex items-center gap-2 px-4 py-2 bg-[#6366f1] hover:bg-[#5558e3] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
            >
              <Music className="w-4 h-4" />
              {isSaving ? 'Enregistrement...' : 'Enregistrer et envoyer à Onelib'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
