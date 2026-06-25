import type { SpotifyTrack } from '../../types';

interface Props { tracks: SpotifyTrack[]; }

export default function SpotifyEmbed({ tracks }: Props) {
  return (
    <div
      className="flex flex-col gap-2 mt-3 pt-3"
      style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
    >
      <p className="text-[9px] uppercase tracking-[0.15em] font-semibold"
        style={{ color: 'rgba(16,185,129,0.55)' }}>
        🎵 Chachu ki picks
      </p>
      {tracks.map(t => (
        <div key={t.spotify_id} className="flex flex-col gap-1">
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid rgba(16,185,129,0.1)' }}
          >
            <iframe
              src={`https://open.spotify.com/embed/track/${t.spotify_id}?utm_source=generator&theme=0`}
              width="100%"
              height="80"
              frameBorder={0}
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              sandbox="allow-scripts allow-popups allow-presentation"
              className="block"
              title={`${t.name} by ${t.artist}`}
              loading="lazy"
            />
          </div>
          <a
            href={`https://open.spotify.com/track/${t.spotify_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] px-1 transition-colors duration-150"
            style={{ color: 'rgba(16,185,129,0.45)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(16,185,129,0.45)'; }}
          >
            {t.name} by {t.artist} ↗
          </a>
        </div>
      ))}
    </div>
  );
}
