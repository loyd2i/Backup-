'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { getWaveformBarBackground } from '@/lib/audio-analyzer';

interface PublicTrackPlayerProps {
  audioUrl: string;
  duration?: number | null;
  waveformPeaks?: string | null;
  onPlay?: () => void;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Lecteur audio public en lecture native (pas un simple lien vers une
// plateforme tierce) - première brique du streaming Onelib façon
// "SoundCloud personnel" sur la fiche artiste publique.
export default function PublicTrackPlayer({ audioUrl, duration, waveformPeaks, onPlay }: PublicTrackPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [trackDuration, setTrackDuration] = useState(duration || 0);
  const hasTrackedPlay = useRef(false);

  const fallbackBars = useRef<number[]>([]);
  if (fallbackBars.current.length === 0) {
    for (let i = 0; i < 80; i++) {
      fallbackBars.current.push(Math.random() * 0.6 + 0.2);
    }
  }
  const waveformBars = (() => {
    if (waveformPeaks) {
      try {
        const parsed = JSON.parse(waveformPeaks);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as number[];
      } catch {
        // Données corrompues : repli sur les barres aléatoires
      }
    }
    return fallbackBars.current;
  })();

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
  }, [audioUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (!hasTrackedPlay.current) {
        hasTrackedPlay.current = true;
        onPlay?.();
      }
      audio.play();
      setIsPlaying(true);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !progressRef.current || !trackDuration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const newTime = percent * trackDuration;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const progress = trackDuration ? (currentTime / trackDuration) * 100 : 0;

  return (
    <div className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4">
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={togglePlay}
          className="w-11 h-11 rounded-full bg-[#6366f1] flex items-center justify-center text-white flex-shrink-0 hover:bg-[#5558e3] transition-colors"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        <div className="text-left flex-1 min-w-0">
          <p className="text-white text-sm font-medium">Écouter sur Studiolib</p>
          <p className="text-gray-500 text-xs">
            {formatTime(currentTime)} / {formatTime(trackDuration)}
          </p>
        </div>
      </div>

      <div
        ref={progressRef}
        onClick={handleProgressClick}
        className="h-14 bg-[#12121a] rounded-xl cursor-pointer relative overflow-hidden"
      >
        <div className="absolute inset-0 flex items-center justify-center gap-[2px] px-2">
          {waveformBars.map((height, i) => {
            const barProgress = (i / waveformBars.length) * 100;
            const isActive = barProgress <= progress;
            return (
              <div
                key={i}
                className="flex-1 rounded-full transition-all duration-150"
                style={{
                  height: `${height * 44}px`,
                  opacity: isActive ? 1 : 0.45 + height * 0.55,
                  background: getWaveformBarBackground(height, isActive, false),
                }}
              />
            );
          })}
        </div>
        <div className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg" style={{ left: `${progress}%` }} />
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          if (!duration) setTrackDuration(e.currentTarget.duration);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => { setIsPlaying(false); setCurrentTime(0); }}
      />
    </div>
  );
}
