import { useRef } from 'react';
import type { ReactionType } from '../types';
import { sfxMap } from '../lib/sfxMap';

export function useSfx(muted: boolean) {
  const current = useRef<HTMLAudioElement | null>(null);

  function play(reaction: ReactionType) {
    const src = sfxMap[reaction];
    if (!src || muted) return;
    if (current.current) {
      current.current.pause();
      current.current.currentTime = 0;
    }
    const audio = new Audio(src);
    current.current = audio;
    audio.play().catch(() => {});
  }

  return { play };
}
