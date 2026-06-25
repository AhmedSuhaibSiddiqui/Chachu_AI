import { useRef, useState, useEffect, useReducer } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { YoutubeVideo } from '../../types';
import { ExternalLink } from 'lucide-react';

interface Props { tracks: YoutubeVideo[]; isLatest?: boolean; }

const N = 60; // 60 frequency points around the circle
const BAR_CFG = Array.from({ length: N }, (_, i) => {
  const isBass = i < 10 || i > 50;
  const isMid = i >= 15 && i <= 45;
  return {
    phase: i * ((2 * Math.PI) / N),
    maxH: 12 + Math.sin((i * Math.PI) / 8) * 8 + (isBass ? 8 : isMid ? 4 : 2),
    f1: 1.6 + (i % 6) * 0.08,
    f2: 3.4 + (i % 8) * 0.12,
    f3: 7.2 + (i % 10) * 0.18,
    bass: isBass ? 0.75 : 0.15,
    mid: isMid ? 0.65 : 0.15,
    treble: (!isBass && !isMid) ? 0.75 : 0.1,
  };
});

function CircularVisualizer({ playing }: { playing: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const heights = useRef<Float32Array>(null as any);
  if (!heights.current) heights.current = new Float32Array(N).fill(2);
  const startT = useRef(0);
  const pausedT = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const draw = (ts: number) => {
      rafRef.current = requestAnimationFrame(draw);
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2;
      const R = 59; // Start drawing visualizer bars outside the rotating circle

      // Calculate Bass Energy for the Aura Pulse (first 8 frequency indices represent bass)
      let bassSum = 0;
      for (let i = 0; i < 8; i++) {
        bassSum += heights.current[i];
      }
      const avgBass = bassSum / 8;
      const pulse = Math.min(1.4, Math.max(1.0, 1.0 + (avgBass / 18) * 0.3));

      // Draw Bass Glowing Halo behind record
      if (playing) {
        const auraGrad = ctx.createRadialGradient(cx, cy, 48, cx, cy, 75 * pulse);
        auraGrad.addColorStop(0, 'rgba(5, 150, 105, 0)');
        auraGrad.addColorStop(0.5, `rgba(16, 185, 129, ${0.12 * (pulse - 0.25)})`);
        auraGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 75 * pulse, 0, 2 * Math.PI);
        ctx.fill();
      }

      // Slow global rotation of the visualizer bars
      const rotationAngle = playing ? (ts * 0.00015) % (2 * Math.PI) : 0;

      heights.current.forEach((_, i) => {
        const c = BAR_CFG[i];
        let target: number;
        if (playing) {
          pausedT.current = 0;
          if (!startT.current) startT.current = ts;
          const t = (ts - startT.current) / 1000;
          target = (
            c.bass * (0.5 + 0.5 * Math.sin(2 * Math.PI * c.f1 * t + c.phase)) +
            c.mid * (0.5 + 0.5 * Math.sin(2 * Math.PI * c.f2 * t + c.phase * 1.4)) +
            c.treble * (0.5 + 0.5 * Math.sin(2 * Math.PI * c.f3 * t + c.phase * 2.2))
          ) * c.maxH;
        } else {
          if (!pausedT.current) { pausedT.current = ts; startT.current = 0; }
          const decay = Math.max(0, 1 - (ts - pausedT.current) / 400);
          target = 2 + (heights.current[i] - 2) * decay * decay;
        }
        heights.current[i] += (target - heights.current[i]) * (playing ? 0.22 : 0.15);
        const h = Math.max(1.5, heights.current[i]);

        const angle = (i / N) * 2 * Math.PI - Math.PI / 2 + rotationAngle;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const x1 = cx + R * cos;
        const y1 = cy + R * sin;
        const x2 = cx + (R + h) * cos;
        const y2 = cy + (R + h) * sin;

        // Draw visualizer bar with linear gradient along the direction of the bar
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = 2.2;

        const barGrad = ctx.createLinearGradient(x1, y1, x2, y2);
        barGrad.addColorStop(0, 'rgba(5, 150, 105, 0.45)');
        barGrad.addColorStop(0.5, 'rgba(16, 185, 129, 0.85)');
        barGrad.addColorStop(1, 'rgba(52, 211, 153, 1)');

        ctx.strokeStyle = barGrad;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Draw Floating Tip Particle (Stardust)
        if (playing && h > 4.5) {
          const px = cx + (R + h + 3.5) * cos;
          const py = cy + (R + h + 3.5) * sin;
          ctx.beginPath();
          ctx.arc(px, py, 1.2, 0, 2 * Math.PI);
          ctx.fillStyle = `rgba(255, 180, 110, ${0.4 + (h / c.maxH) * 0.6})`;
          ctx.shadowBlur = 3;
          ctx.shadowColor = 'var(--accent)';
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing]);

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={200}
      aria-hidden="true"
      style={{ width: '200px', height: '200px', display: 'block', margin: '0 auto' }}
    />
  );
}

function formatTime(sec: number): string {
  if (isNaN(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// ── Global YouTube IFrame API Script Loader ──────────────────────────────────
let ytScriptLoading = false;
const ytCallbacks: (() => void)[] = [];

function loadYoutubeScript(): Promise<void> {
  return new Promise((resolve) => {
    if ((window as any).YT && (window as any).YT.Player) {
      resolve();
      return;
    }

    ytCallbacks.push(resolve);

    (window as any).onYouTubeIframeAPIReady = () => {
      while (ytCallbacks.length > 0) {
        const cb = ytCallbacks.shift();
        if (cb) cb();
      }
    };

    if (!ytScriptLoading && !document.getElementById('youtube-iframe-api')) {
      ytScriptLoading = true;
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
    }
  });
}

export default function MusicEmbed({ tracks, isLatest }: Props) {
  const [selectedVideo, setSelectedVideo] = useState<YoutubeVideo | null>(null);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  const video = selectedVideo;

  const [player, setPlayer] = useState<any>(null);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragValue, setDragValue] = useState(0);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDraggingPlayer, setIsDraggingPlayer] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const playerPosRef = useRef({ x: 0, y: 0 });
  const [draggedDistance, setDraggedDistance] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const [dimState, setDimState] = useReducer((prev: any, next: any) => ({ ...prev, ...next }), { scrollWidth: 0, clientWidth: 0, isTitleOverflowing: false });
  const { scrollWidth, clientWidth, isTitleOverflowing } = dimState;

  const observerRef = useRef<HTMLDivElement>(null);
  const [isIntersecting, setIsIntersecting] = useState(true);
  
  const [playerState, updatePlayerState] = useReducer(
    (prev: any, next: any) => ({ ...prev, ...next }),
    { playing: false, currentTime: 0, duration: 0, loadingPlayer: false, isActivePlayer: false }
  );
  const { playing, currentTime, duration, loadingPlayer, isActivePlayer } = playerState;
  const [isHoveringDropZone, setIsHoveringDropZone] = useState(false);
  const [userDismissed, setUserDismissed] = useState(false);

  useEffect(() => {
    const el = observerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
        if (!entry.isIntersecting && isActivePlayer) {
          setPosition({ x: 0, y: 0 });
          playerPosRef.current = { x: 0, y: 0 };
        }
      },
      {
        threshold: 0,
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [video, isActivePlayer]);

  useEffect(() => {
    if (!video) return;
    const parent = parentRef.current;
    const title = titleRef.current;
    if (!parent || !title) return;

    const updateDimensions = () => {
      const containerWidth = parent.clientWidth;
      const textWidth = title.scrollWidth;
      setDimState({
        scrollWidth: textWidth,
        clientWidth: containerWidth,
        isTitleOverflowing: textWidth > containerWidth
      });
    };

    updateDimensions();

    const timer = setTimeout(updateDimensions, 150);

    window.addEventListener('resize', updateDimensions);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateDimensions);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.title, playing]);

  const ytUrl = video ? `https://www.youtube.com/watch?v=${video.video_id}` : '';



  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a') || target.closest('input')) return;

    setIsDraggingPlayer(true);
    setDraggedDistance(0);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingPlayer) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setDraggedDistance(Math.sqrt(dx * dx + dy * dy));
    setPosition({
      x: playerPosRef.current.x + dx,
      y: playerPosRef.current.y + dy,
    });
    
    // Check if near bottom drop zone
    if (e.clientY > window.innerHeight - 150) {
      setIsHoveringDropZone(true);
    } else {
      setIsHoveringDropZone(false);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingPlayer) return;
    setIsDraggingPlayer(false);
    
    if (isHoveringDropZone) {
      setUserDismissed(true);
      if (playing && player) {
        player.pauseVideo();
        updatePlayerState({ playing: false });
      }
      setIsHoveringDropZone(false);
      setPosition({ x: 0, y: 0 });
      playerPosRef.current = { x: 0, y: 0 };
      e.currentTarget.releasePointerCapture(e.pointerId);
      return;
    }
    
    setIsHoveringDropZone(false);
    
    const W = window.innerWidth;
    const H = window.innerHeight;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const playerW = rect.width;
    const playerH = rect.height;
    const padding = 20;

    // Base absolute position (when x=0, y=0 is at top: 20px, right: 20px)
    const baseLeft = W - playerW - padding;
    const baseTop = padding;

    // Current absolute center
    const cx = rect.left + playerW / 2;
    const cy = rect.top + playerH / 2;

    let targetX = 0;
    let targetY = 0;

    if (cx > W / 2) {
      targetX = 0;
    } else {
      targetX = padding - baseLeft;
    }

    if (cy > H / 2) {
      targetY = (H - playerH - padding) - baseTop;
    } else {
      targetY = 0;
    }

    setPosition({ x: targetX, y: targetY });
    playerPosRef.current = { x: targetX, y: targetY };
    
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleCompactPlayerClick = () => {
    if (draggedDistance < 5) {
      scrollToEmbed();
    }
  };

  // Initialize YT Player using the official JavaScript IFrame API dynamically
  useEffect(() => {
    if (!video) return;
    let ytPlayer: any = null;
    let isMounted = true;

    loadYoutubeScript().then(() => {
      if (!isMounted || !containerRef.current) return;

      try {
        ytPlayer = new (window as any).YT.Player(containerRef.current, {
          host: 'https://www.youtube.com',
          height: '100%',
          width: '100%',
          videoId: video.video_id,
          playerVars: {
            autoplay: shouldAutoPlay ? 1 : 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            modestbranding: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              if (!isMounted) return;
              const dur = event.target.getDuration();
              updatePlayerState({ duration: dur > 0 ? dur : 0, loadingPlayer: false });
              
              event.target.setVolume(volume);
              if (isMuted) event.target.mute();
              else event.target.unMute();

              if (shouldAutoPlay) {
                event.target.playVideo();
                updatePlayerState({ playing: true });
              }
            },
            onStateChange: (event: any) => {
              if (!isMounted) return;
              const state = event.data;
              // playing = 1, paused = 2, ended = 0
              if (state === 1) {
                updatePlayerState({ playing: true, isActivePlayer: true });
                window.dispatchEvent(new CustomEvent('ai-music-play', { detail: { videoId: video.video_id } }));
              } else if (state === 2) {
                updatePlayerState({ playing: false });
                window.dispatchEvent(new CustomEvent('ai-music-stop'));
              } else if (state === 0) {
                updatePlayerState({ playing: false, currentTime: 0, isActivePlayer: false });
                window.dispatchEvent(new CustomEvent('ai-music-stop'));
              }
            }
          }
        });
        setPlayer(ytPlayer);
      } catch (err) {
        console.error('Failed to init YT player:', err);
        updatePlayerState({ loadingPlayer: false });
      }
    });

    return () => {
      isMounted = false;
      if (ytPlayer && typeof ytPlayer.destroy === 'function') {
        try {
          ytPlayer.destroy();
        } catch { }
      }
      window.dispatchEvent(new CustomEvent('ai-music-stop'));
      setPlayer(null);
      updatePlayerState({ playing: false });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.video_id]);

  // Poll current time in real-time when the video is playing
  useEffect(() => {
    if (!player || !playing || isDragging) return;

    const interval = setInterval(() => {
      try {
        const time = player.getCurrentTime();
        const dur = player.getDuration();
        if (typeof time === 'number' && !isNaN(time)) {
          updatePlayerState({ currentTime: time });
        }
        if (typeof dur === 'number' && !isNaN(dur) && dur > 0) {
          updatePlayerState({ duration: dur });
        }
      } catch { }
    }, 200);

    return () => clearInterval(interval);
  }, [player, playing, isDragging]);

  // Synchronize playing states across multiple players on screen (Only one plays at a time)
  useEffect(() => {
    const handleGlobalPlay = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.videoId !== video?.video_id) {
        updatePlayerState({ isActivePlayer: false });
        if (playing && player) {
          try {
            player.pauseVideo();
            updatePlayerState({ playing: false });
          } catch { }
        }
      } else {
        updatePlayerState({ isActivePlayer: true });
      }
    };

    window.addEventListener('ai-music-play', handleGlobalPlay);
    return () => window.removeEventListener('ai-music-play', handleGlobalPlay);
  }, [player, playing, video?.video_id]);

  const togglePlay = () => {
    if (!player) return;
    if (playing) {
      player.pauseVideo();
      updatePlayerState({ playing: false });
    } else {
      window.dispatchEvent(new CustomEvent('ai-music-play', { detail: { videoId: video?.video_id } }));
      player.playVideo();
      updatePlayerState({ playing: true });
    }
  };

  const restartSong = () => {
    if (!player) return;
    player.seekTo(0, true);
    updatePlayerState({ currentTime: 0 });
  };

  const toggleMute = () => {
    if (!player) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (nextMute) {
      player.mute();
    } else {
      player.unMute();
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsDragging(true);
    setDragValue(parseFloat(e.target.value));
  };

  const handleSeekEnd = () => {
    setIsDragging(false);
    if (player) {
      player.seekTo(dragValue, true);
    }
    updatePlayerState({ currentTime: dragValue });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!player) return;
    const val = parseInt(e.target.value, 10);
    setVolume(val);
    player.setVolume(val);
    if (val > 0 && isMuted) {
      player.unMute();
      setIsMuted(false);
    }
  };

  const progressPercent = duration > 0 ? ((isDragging ? dragValue : currentTime) / duration) * 100 : 0;
  const sliderStyle = {
    background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${progressPercent}%, rgba(255,255,255,0.1) ${progressPercent}%, rgba(255,255,255,0.1) 100%)`
  };

  const volumePercent = isMuted ? 0 : volume;
  const volumeSliderStyle = {
    background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${volumePercent}%, rgba(255,255,255,0.15) ${volumePercent}%, rgba(255,255,255,0.15) 100%)`
  };

  const scrollToEmbed = () => {
    observerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const dropZoneMarkup = isDraggingPlayer && createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: isHoveringDropZone ? 1.15 : 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.8 }}
        transition={{ duration: 0.2 }}
        style={{
          position: 'fixed',
          bottom: '100px',
          left: '50%',
          marginLeft: '-30px',
          zIndex: 10000,
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: isHoveringDropZone ? 'rgba(239, 68, 68, 0.9)' : 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(12px)',
          border: `2px solid ${isHoveringDropZone ? '#ef4444' : 'rgba(255,255,255,0.1)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isHoveringDropZone ? '0 0 20px rgba(239, 68, 68, 0.5)' : '0 10px 25px rgba(0,0,0,0.5)',
          pointerEvents: 'none'
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'white', transition: 'transform 0.2s', transform: isHoveringDropZone ? 'rotate(90deg)' : 'rotate(0deg)' }}>
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
  const dragOverlay = isDraggingPlayer && createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(6px)',
        zIndex: 9998,
        pointerEvents: 'none',
      }}
    />,
    document.body
  );

  const compactPlayerMarkup = isActivePlayer && !isIntersecting && !userDismissed && video && createPortal(
    <div
      className="floating-compact-player"
      onClick={handleCompactPlayerClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        width: '340px',
        zIndex: 9999,
        cursor: isDraggingPlayer ? 'grabbing' : 'default',
        touchAction: 'none',
        transform: `translate(${position.x}px, ${position.y}px)`,
        transition: isDraggingPlayer ? 'none' : 'transform 0.18s cubic-bezier(0.22,1,0.36,1)',
        userSelect: 'none',
      }}
    >
      {/* Glass card */}
      <div style={{
        background: 'rgba(10, 10, 14, 0.82)',
        backdropFilter: 'blur(24px) saturate(1.6)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '18px',
        boxShadow: [
          '0 0 0 1px rgba(16,185,129,0.18)',
          '0 8px 32px rgba(0,0,0,0.55)',
          '0 2px 8px rgba(0,0,0,0.4)',
          playing ? '0 0 28px rgba(16,185,129,0.12)' : '',
        ].filter(Boolean).join(', '),
        overflow: 'hidden',
        position: 'relative',
      }}>

        {/* Ambient glow strip behind album */}
        {playing && (
          <div style={{
            position: 'absolute',
            top: '-30%',
            left: '-10%',
            width: '80px',
            height: '160%',
            background: 'radial-gradient(ellipse at center, rgba(16,185,129,0.18) 0%, transparent 70%)',
            pointerEvents: 'none',
            zIndex: 0,
          }} />
        )}

        {/* Main row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 12px',
          position: 'relative',
          zIndex: 1,
        }}>

          {/* Album art — drag handle */}
          <div
            style={{ cursor: 'grab', flexShrink: 0 }}
            title="Drag to reposition"
          >
            <div
              className={playing ? 'mini-rotating-album' : 'mini-paused-album'}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: `2px solid ${playing ? 'var(--accent)' : 'rgba(16,185,129,0.35)'}`,
                background: '#0d0d12',
                boxShadow: playing
                  ? '0 0 12px rgba(16,185,129,0.45), inset 0 0 6px rgba(0,0,0,0.6)'
                  : '0 2px 8px rgba(0,0,0,0.4)',
                flexShrink: 0,
                transition: 'border-color 0.3s, box-shadow 0.3s',
              }}
            >
              {video?.thumbnail ? (
                <img
                  src={video?.thumbnail}
                  alt={video?.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg style={{ width: '18px', color: 'var(--accent)' }} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Track info + waveform */}
          <div style={{ flex: 1, minWidth: 0, pointerEvents: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
              {/* Live waveform bars */}
              <div className={playing ? 'mini-waveform playing' : 'mini-waveform'} aria-hidden>
                {[0,1,2,3].map(i => (
                  <span key={i} className="wf-bar" style={{ animationDelay: `${i * 0.12}s` }} />
                ))}
              </div>
              <span style={{
                fontSize: '9px',
                fontWeight: 600,
                letterSpacing: '0.08em',
                color: playing ? 'var(--accent)' : '#64748b',
                textTransform: 'uppercase',
                transition: 'color 0.3s',
                fontFamily: "'Inter', system-ui, sans-serif",
              }}>
                {playing ? 'Now Playing' : 'Paused'}
              </span>
            </div>

            <p style={{
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#f1f5f9',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontFamily: "'Inter', system-ui, sans-serif",
              lineHeight: 1.3,
            }}>
              {video?.title}
            </p>
            <p style={{
              fontSize: '10px',
              color: '#64748b',
              margin: '1px 0 0 0',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontFamily: "'Inter', system-ui, sans-serif",
            }}>
              {video?.channel}
            </p>
          </div>

          {/* Controls */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Play / Pause */}
            <button type="button"
              onClick={togglePlay}
              title={playing ? 'Pause' : 'Play'}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: playing
                  ? 'linear-gradient(135deg, var(--accent), var(--accent-dim))'
                  : 'rgba(16,185,129,0.15)',
                border: playing ? 'none' : '1px solid rgba(16,185,129,0.35)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: playing ? '0 2px 12px rgba(16,185,129,0.4)' : 'none',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'scale(1.1)';
                if (!playing) e.currentTarget.style.background = 'rgba(16,185,129,0.25)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'scale(1)';
                if (!playing) e.currentTarget.style.background = 'rgba(16,185,129,0.15)';
              }}
            >
              {playing ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Navigate to embed */}
            <button type="button"
              onClick={e => { e.stopPropagation(); scrollToEmbed(); }}
              title="Jump to player"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#475569',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = 'var(--accent)';
                e.currentTarget.style.borderColor = 'rgba(16,185,129,0.35)';
                e.currentTarget.style.background = 'rgba(16,185,129,0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = '#475569';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <polyline points="17 11 12 6 7 11" />
                <polyline points="17 18 12 13 7 18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Progress bar — flush to bottom */}
        <div style={{
          position: 'relative',
          height: '2px',
          background: 'rgba(255,255,255,0.05)',
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            width: `${progressPercent}%`,
            background: 'linear-gradient(90deg, var(--accent-dim), var(--accent), var(--accent-light))',
            transition: isDragging ? 'none' : 'width 0.25s linear',
            borderRadius: '0 2px 2px 0',
          }} />
          {/* Playhead dot */}
          {progressPercent > 0 && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: `${progressPercent}%`,
              transform: 'translate(-50%, -50%)',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--accent-light)',
              boxShadow: '0 0 6px rgba(16,185,129,0.8)',
            }} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );

  if (!video) {
    return (
      <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid rgba(16,185,129,0.12)' }}>
        <div style={{
          background: 'linear-gradient(180deg, #101014 0%, #060608 100%)',
          border: '1px solid rgba(16,185,129,0.15)',
          borderRadius: '20px',
          padding: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          maxWidth: '320px',
          margin: '0 auto',
        }}>
          <p style={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--accent)',
            margin: '0 0 12px 0',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontFamily: "'Inter', system-ui, sans-serif",
          }}>
            Song Matches (Select to Play)
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tracks.map((t) => (
              <button type="button"
                key={t.video_id}
                onClick={() => {
                  setSelectedVideo(t);
                  setShouldAutoPlay(true);
                  updatePlayerState({ loadingPlayer: true });
                }}
                className="flex items-center gap-3 p-2 rounded-xl text-left transition-all duration-200"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                  width: '100%',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                }}
              >
                <img
                  src={t.thumbnail}
                  alt=""
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '6px',
                    objectFit: 'cover',
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: '#f8fafc',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontFamily: "'Inter', system-ui, sans-serif",
                  }}>
                    {t.title}
                  </p>
                  <p style={{
                    fontSize: '9.5px',
                    color: '#cbd5e1',
                    margin: '2px 0 0 0',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontFamily: "'Inter', system-ui, sans-serif",
                  }}>
                    {t.channel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={observerRef} style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid rgba(16,185,129,0.12)' }}>
      {/* Lark Player Custom MP3 Widget */}
      <div style={{
        background: 'linear-gradient(180deg, #101014 0%, #060608 100%)',
        border: `1px solid ${playing ? 'rgba(16,185,129,0.25)' : 'rgba(16,185,129,0.12)'}`,
        borderRadius: '24px',
        padding: '16px',
        boxShadow: playing ? '0 12px 32px rgba(16,185,129,0.06)' : '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'border-color .3s, box-shadow .3s',
        position: 'relative',
        overflow: 'hidden',
        maxWidth: '310px',
        margin: '0 auto',
      }}>
        {/* Ambient YouTube Video Backdrop */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
          overflow: 'hidden',
          opacity: playing ? 0.65 : 0.25,
          transition: 'opacity 0.5s ease',
        }}>
          <div
            ref={containerRef}
            style={{
              width: '140%',
              height: '140%',
              position: 'absolute',
              top: '-20%',
              left: '-20%',
              filter: 'blur(10px) brightness(0.55) saturate(1.8)',
              transform: 'scale(1.25)',
            }}
          />
        </div>

        {loadingPlayer ? (
          <div style={{
            position: 'relative',
            zIndex: 10,
            height: '240px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
          }}>
            <div className="hud-spinner" style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '2.5px solid rgba(16, 185, 129, 0.12)',
              borderTopColor: 'var(--accent)',
              animation: 'spin 0.8s linear infinite',
            }} />
            <p style={{
              fontSize: '11px',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.45)',
              letterSpacing: '0.05em',
              fontFamily: "'Inter', system-ui, sans-serif",
            }}>
              Loading player...
            </p>
          </div>
        ) : (
          <>{/* Foreground Content */}
            <div style={{ position: 'relative', zIndex: 10 }}>

              {/* Floating Top Header (Watch on YouTube) */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '8px' }}>
                <a href={ytUrl} target="_blank" rel="noopener noreferrer"
                  title="Watch Video on YouTube"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '10px',
                    color: '#94a3b8',
                    textDecoration: 'none',
                    transition: 'color .2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; }}
                >
                  <ExternalLink style={{ width: '11px', height: '11px' }} />
                  <span style={{ fontSize: '9px', fontWeight: 500 }}>Watch</span>
                </a>
              </div>

              {/* Center: Circular Album Cover & Beat Visualizer Ring */}
              <div style={{ position: 'relative', width: '200px', height: '200px', margin: '0 auto' }}>

                {/* Circular Visualizer Canvas */}
                <CircularVisualizer playing={playing} />

                {/* Rotating Album Circle Overlay */}
                <div
                  className={playing ? 'rotating-album' : 'paused-album'}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '110px',
                    height: '110px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2.5px solid var(--accent)',
                    boxShadow: '0 0 16px rgba(16, 185, 129, 0.4), inset 0 0 8px rgba(0,0,0,0.8)',
                    background: '#0d0d12',
                    pointerEvents: 'none',
                    transform: 'translate(-50%, -50%)',
                    transformOrigin: 'center center'
                  }}
                >
                  {video.thumbnail ? (
                    <img src={video.thumbnail} alt={video.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg style={{ width: '36px', color: 'var(--accent)' }} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* Song Info Section */}
              <div style={{ textAlign: 'center', marginTop: '8px', padding: '0 8px', overflow: 'hidden' }}>
                <div
                  ref={parentRef}
                  style={{
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    width: '100%',
                    position: 'relative'
                  }}
                >
                  <h4
                    ref={titleRef}
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#f8fafc',
                      margin: '0 0 4px 0',
                      display: isTitleOverflowing ? 'inline-block' : 'block',
                      textAlign: isTitleOverflowing ? 'left' : 'center',
                      fontFamily: "'Inter', system-ui, sans-serif",
                      textShadow: '0 1.5px 3px rgba(0,0,0,0.9)',
                      animation: isTitleOverflowing && playing ? 'titleMarquee 10s linear infinite' : 'none',
                      paddingRight: isTitleOverflowing ? '24px' : '0',
                      transform: 'translateX(0)',
                      ...({ '--scroll-dist': `-${scrollWidth - clientWidth}px` } as any)
                    }}
                  >
                    {video.title}
                  </h4>
                </div>
                <p style={{
                  fontSize: '10.5px',
                  color: '#cbd5e1',
                  margin: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontFamily: "'Inter', system-ui, sans-serif",
                  textShadow: '0 1px 2px rgba(0,0,0,0.85)',
                }}>
                  {video.channel}
                </p>
              </div>

              {/* Seek Progress Bar Section */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px', marginBottom: '8px' }}>
                <span style={{ fontSize: '10px', color: '#cbd5e1', minWidth: '24px', textAlign: 'right', fontFamily: 'monospace', textShadow: '0 1.5px 2px rgba(0,0,0,0.9)' }}>
                  {formatTime(isDragging ? dragValue : currentTime)}
                </span>

                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={isDragging ? dragValue : currentTime}
                  onChange={handleSeekChange}
                  onMouseUp={handleSeekEnd}
                  onTouchEnd={handleSeekEnd}
                  style={sliderStyle}
                  className="media-slider"
                />

                <span style={{ fontSize: '10px', color: '#cbd5e1', minWidth: '24px', textAlign: 'left', fontFamily: 'monospace', textShadow: '0 1.5px 2px rgba(0,0,0,0.9)' }}>
                  {formatTime(duration)}
                </span>
              </div>

              {/* Lark Controls Panel */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>

                {/* Passive Shuffle Icon */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    color: '#64748b',
                    cursor: 'pointer',
                    width: '80px',
                    justifyContent: 'flex-start',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#64748b'; }}
                >
                  <svg style={{ width: '15px' }} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.38 10.15l-1.41 1.41 3.1 3.1L14.5 20H20v-5.5l-2.04 2.04-3.08-3.08z" />
                  </svg>
                </div>

                {/* Central Controls: Prev, Play/Pause, Next */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Prev Button (Restart song) */}
                  <button type="button"
                    onClick={restartSong}
                    title="Restart"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; }}
                  >
                    <svg style={{ width: '16px', fill: 'currentColor' }} viewBox="0 0 24 24">
                      <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                    </svg>
                  </button>

                  {/* Play/Pause Button */}
                  <button type="button"
                    onClick={togglePlay}
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'var(--accent)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      boxShadow: playing ? '0 0 16px rgba(16,185,129,0.45)' : 'none',
                      transition: 'transform 0.15s, background-color 0.2s, box-shadow 0.2s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'scale(1.08)';
                      e.currentTarget.style.backgroundColor = 'var(--accent-dim)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.backgroundColor = 'var(--accent)';
                    }}
                  >
                    {playing ? (
                      <svg style={{ width: '16px', fill: 'currentColor' }} viewBox="0 0 24 24">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                      </svg>
                    ) : (
                      <svg style={{ width: '16px', fill: 'currentColor', marginLeft: '3px' }} viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>

                  {/* Next Button (Restart) */}
                  <button type="button"
                    onClick={restartSong}
                    title="Next (Restart)"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; }}
                  >
                    <svg style={{ width: '16px', fill: 'currentColor' }} viewBox="0 0 24 24">
                      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                  </button>
                </div>

                {/* Grouped Volume Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '80px', justifyContent: 'flex-end' }}>
                  <button type="button"
                    onClick={toggleMute}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: isMuted || volume === 0 ? '#ef4444' : '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '2px',
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={e => { if (!isMuted) e.currentTarget.style.color = 'var(--accent)'; }}
                    onMouseLeave={e => { if (!isMuted) e.currentTarget.style.color = '#94a3b8'; }}
                  >
                    {isMuted || volume === 0 ? (
                      <svg style={{ width: '15px' }} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                      </svg>
                    ) : volume < 40 ? (
                      <svg style={{ width: '15px' }} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7 9v6h4l5 5V4l-5 5H7zm11.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                      </svg>
                    ) : (
                      <svg style={{ width: '15px' }} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                      </svg>
                    )}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    style={volumeSliderStyle}
                    className="media-slider volume-slider"
                  />
                </div>
              </div>

            </div>
          </>
        )}
      </div>

      {/* Compact Player & Drop Zone */}
      {dragOverlay}
      {dropZoneMarkup}
      {compactPlayerMarkup}

      {/* Compact Player Portal (Unselected Matches for Latest Message) */}
      {isLatest && !video && !isIntersecting && createPortal(
        <div
          onClick={scrollToEmbed}
          className="floating-compact-player"
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9998,
            background: 'rgba(10, 10, 14, 0.85)',
            backdropFilter: 'blur(24px) saturate(1.6)',
            WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
            border: '1px solid rgba(16,185,129,0.4)',
            borderRadius: '99px',
            padding: '10px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            color: 'var(--accent)',
            fontSize: '12.5px',
            fontWeight: 600,
            transition: 'transform 0.2s, background 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.background = 'rgba(16,185,129,0.15)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.background = 'rgba(10, 10, 14, 0.85)';
          }}
        >
          <svg className="w-4 h-4 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M9 18V5l12-2v13"></path>
            <circle cx="6" cy="18" r="3"></circle>
            <circle cx="18" cy="16" r="3"></circle>
          </svg>
          {tracks.length} Song Matches
        </div>,
        document.body
      )}

      <style>{`
        /* ── Media Slider ───────────────────────────────────── */
        .media-slider {
          -webkit-appearance: none;
          appearance: none;
          height: 3px;
          border-radius: 2.5px;
          outline: none;
          cursor: pointer;
          transition: background 0.2s;
          width: 100%;
        }
        .media-slider::-webkit-slider-runnable-track {
          height: 3px;
          cursor: pointer;
        }
        .media-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 10px;
          width: 10px;
          border-radius: 50%;
          background: var(--accent);
          cursor: pointer;
          margin-top: -3.5px;
          box-shadow: 0 0 5px rgba(16,185,129,0.8);
          opacity: 0;
          transition: opacity 0.15s, transform 0.12s;
        }
        .media-slider:hover::-webkit-slider-thumb,
        .media-slider:active::-webkit-slider-thumb { opacity: 1; }
        .media-slider::-webkit-slider-thumb:hover  { transform: scale(1.3); }
        .volume-slider { width: 45px; }

        /* ── Main album rotation ────────────────────────────── */
        @keyframes rotateAlbum {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to   { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .rotating-album { animation: rotateAlbum 20s linear infinite; }
        .paused-album   { animation: rotateAlbum 20s linear infinite; animation-play-state: paused; }

        /* ── Mini player album ──────────────────────────────── */
        @keyframes miniRotate {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .mini-rotating-album { animation: miniRotate 16s linear infinite; }
        .mini-paused-album   { animation: miniRotate 16s linear infinite; animation-play-state: paused; }

        /* ── Waveform bars ──────────────────────────────────── */
        .mini-waveform {
          display: flex;
          align-items: center;
          gap: 2px;
          height: 12px;
        }
        .wf-bar {
          display: inline-block;
          width: 2.5px;
          height: 5px;
          border-radius: 2px;
          background: #64748b;
          transition: background 0.3s;
        }
        .mini-waveform.playing .wf-bar {
          background: var(--accent);
          animation: wfPulse 0.8s ease-in-out infinite alternate;
        }
        @keyframes wfPulse {
          0%   { height: 3px;  opacity: 0.6; }
          100% { height: 12px; opacity: 1; }
        }
        .mini-waveform.playing .wf-bar:nth-child(1) { animation-delay: 0.00s; }
        .mini-waveform.playing .wf-bar:nth-child(2) { animation-delay: 0.15s; }
        .mini-waveform.playing .wf-bar:nth-child(3) { animation-delay: 0.30s; }
        .mini-waveform.playing .wf-bar:nth-child(4) { animation-delay: 0.10s; }

        /* ── Marquee ────────────────────────────────────────── */
        @keyframes titleMarquee {
          0%, 15%   { transform: translateX(0); }
          50%, 65%  { transform: translateX(var(--scroll-dist, 0px)); }
          100%      { transform: translateX(0); }
        }

        /* ── Compact player entry ───────────────────────────── */
        @keyframes miniPlayerIn {
          from { opacity: 0; transform: translateY(-12px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0)     scale(1); }
        }
        .floating-compact-player {
          animation: miniPlayerIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @media (max-width: 480px) {
          .floating-compact-player {
            right: 12px !important;
            left: 12px  !important;
            width: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

