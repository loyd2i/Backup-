'use client';

import { useEffect, useRef } from 'react';

export interface LyricLine {
  time: number;
  text: string;
}

interface SyncedLyricsProps {
  lines: LyricLine[];
  currentTime: number;
  onSeek?: (time: number) => void;
}

// Défilement karaoké des paroles sur la page publique Onelib - la ligne en
// cours est surlignée et amenée au centre, en suivant le lecteur audio.
export default function SyncedLyrics({ lines, currentTime, onSeek }: SyncedLyricsProps) {
  const activeLineRef = useRef<HTMLParagraphElement>(null);

  let activeIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time <= currentTime) activeIndex = i;
    else break;
  }

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  if (lines.length === 0) return null;

  return (
    <div className="w-full mt-6 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6">
      <p className="text-gray-500 text-xs uppercase tracking-wide mb-4">Paroles</p>
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {lines.map((line, i) => (
          <p
            key={i}
            ref={i === activeIndex ? activeLineRef : undefined}
            onClick={() => onSeek?.(line.time)}
            className={`text-lg leading-relaxed transition-colors ${
              onSeek ? 'cursor-pointer' : ''
            } ${i === activeIndex ? 'text-white font-semibold' : 'text-gray-500 hover:text-gray-300'}`}
          >
            {line.text}
          </p>
        ))}
      </div>
    </div>
  );
}
