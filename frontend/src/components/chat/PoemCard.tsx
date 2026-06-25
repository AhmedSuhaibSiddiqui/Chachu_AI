import React from 'react';
import { Flower2, Skull, Flame, Heart, Leaf, CloudRain, Quote, Moon, Download, Loader2 } from 'lucide-react';

interface PoemData {
  title: string;
  author: string;
  theme?: string;
  stanzas: string[][];
}

interface PoemCardProps {
  poem: PoemData;
}

const GOOGLE_FONTS_URL = `https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Comic+Neue:wght@700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Creepster&family=Playfair+Display:ital,wght@0,400;0,600;1,400;1,600&family=Poppins:wght@300;400;500;600&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap`;

const THEME_MAP: Record<string, any> = {
  romantic: {
    bg: 'linear-gradient(160deg, #1a0a12 0%, #2d1020 100%)',
    color: '#f8d7e3',
    font: "'Playfair Display', 'Georgia', serif",
    accentColor: '#e8799a',
    borderColor: 'rgba(232,121,154,0.15)',
    icon: <Heart size={20} style={{ color: '#e8799a', opacity: 0.8 }} />,
    divider: 'rgba(232,121,154,0.2)',
  },
  horror: {
    bg: 'linear-gradient(160deg, #060606 0%, #100808 100%)',
    color: '#d1d1d1',
    font: "'Lora', 'Georgia', serif",
    accentColor: '#cc2200',
    borderColor: 'rgba(180,0,0,0.2)',
    icon: <Skull size={20} style={{ color: '#cc2200', opacity: 0.8 }} />,
    divider: 'rgba(180,0,0,0.2)',
  },
  courageous: {
    bg: 'linear-gradient(160deg, #07101f 0%, #0d1f3c 100%)',
    color: '#e8f0fe',
    font: "'Cinzel', 'Georgia', serif",
    accentColor: '#6699ff',
    borderColor: 'rgba(102,153,255,0.15)',
    icon: <Flame size={20} style={{ color: '#6699ff', opacity: 0.9 }} />,
    divider: 'rgba(102,153,255,0.15)',
  },
  funny: {
    bg: 'linear-gradient(160deg, #0f1a24 0%, #162030 100%)',
    color: '#e4e4e7',
    font: "'Poppins', sans-serif",
    accentColor: '#f59e0b',
    borderColor: 'rgba(245,158,11,0.15)',
    icon: <Quote size={20} style={{ color: '#f59e0b', opacity: 0.8 }} />,
    divider: 'rgba(245,158,11,0.12)',
  },
  nature: {
    bg: 'linear-gradient(160deg, #071410 0%, #0d1f18 100%)',
    color: '#d1ead8',
    font: "'Cormorant Garamond', 'Georgia', serif",
    accentColor: '#4ade80',
    borderColor: 'rgba(74,222,128,0.15)',
    icon: <Leaf size={20} style={{ color: '#4ade80', opacity: 0.8 }} />,
    divider: 'rgba(74,222,128,0.15)',
  },
  melancholy: {
    bg: 'linear-gradient(160deg, #0c0d14 0%, #111522 100%)',
    color: '#b0b8cc',
    font: "'Lora', 'Georgia', serif",
    accentColor: '#7a8bb0',
    borderColor: 'rgba(122,139,176,0.15)',
    icon: <CloudRain size={20} style={{ color: '#7a8bb0', opacity: 0.7 }} />,
    divider: 'rgba(122,139,176,0.12)',
  },
  spiritual: {
    bg: 'linear-gradient(160deg, #0c0c14 0%, #13101e 100%)',
    color: '#e8e0d0',
    font: "'Lora', 'Georgia', serif",
    accentColor: '#c4a96e',
    borderColor: 'rgba(196,169,110,0.2)',
    icon: <Moon size={20} style={{ color: '#c4a96e', opacity: 0.8 }} />,
    divider: 'rgba(196,169,110,0.15)',
  },
  default: {
    bg: 'linear-gradient(160deg, #0f0f14 0%, #131318 100%)',
    color: '#d4d4d8',
    font: "'Lora', 'Georgia', serif",
    accentColor: '#818cf8',
    borderColor: 'rgba(129,140,248,0.12)',
    icon: <Flower2 size={20} style={{ color: '#818cf8', opacity: 0.7 }} />,
    divider: 'rgba(129,140,248,0.1)',
  }
};

export default function PoemCard({ poem }: PoemCardProps) {
  const themeKey = poem.theme?.toLowerCase() || 'default';
  const theme = THEME_MAP[themeKey] || THEME_MAP['default'];
  const [isDownloading, setIsDownloading] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      // @ts-ignore - html2canvas is attached to window
      if (!window.html2canvas) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load html2canvas"));
          document.body.appendChild(script);
        });
      }

      // @ts-ignore
      const canvas = await window.html2canvas(cardRef.current, {
        useCORS: true,
        scale: 2.5,
        backgroundColor: null,
        logging: false,
      });

      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `${poem.title.replace(/\s+/g, '_').toLowerCase()}_poem.png`;
      link.click();
    } catch (err) {
      console.error("Error generating Image", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative group/card w-full max-w-xl mx-auto my-6">
      {/* Download Image Button */}
      <button type="button" 
        onClick={handleDownloadImage}
        disabled={isDownloading}
        className="absolute z-20 top-4 right-4 bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white p-2.5 rounded-full shadow-xl transition-all duration-300 opacity-0 group-hover/card:opacity-100 hover:scale-105 disabled:opacity-50 disabled:cursor-wait"
        title="Download Poem as Image"
      >
        {isDownloading ? (
          <Loader2 size={18} className="animate-spin" style={{ color: theme.accentColor }} />
        ) : (
          <Download size={18} style={{ color: theme.accentColor }} />
        )}
      </button>

      <div
        ref={cardRef}
        className="w-full"
        style={{
          background: theme.bg,
          border: `1px solid ${theme.borderColor}`,
          borderRadius: '1.25rem',
          overflow: 'hidden',
          boxShadow: `0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)`,
        }}
      >
        <style>{`@import url('${GOOGLE_FONTS_URL}');`}</style>

        {/* Top accent bar */}
        <div style={{ height: '2px', background: `linear-gradient(90deg, transparent, ${theme.accentColor}55, transparent)` }} />

        <div className="px-8 pt-9 pb-10 sm:px-12 sm:pt-11 sm:pb-12">
          {/* Icon + Title cluster */}
          <div className="flex flex-col items-start gap-3 mb-8">
            <div
              className="flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] tracking-[0.2em] uppercase font-medium"
              style={{
                background: `${theme.accentColor}15`,
                color: theme.accentColor,
                border: `1px solid ${theme.accentColor}25`,
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              {theme.icon}
              <span>Poem</span>
            </div>

            <h2
              className="text-[22px] sm:text-[26px] font-semibold leading-snug mt-1"
              style={{
                fontFamily: theme.font,
                color: '#f5f5f5',
                letterSpacing: '-0.01em',
              }}
            >
              {poem.title}
            </h2>

            <p
              className="text-[11px] tracking-[0.22em] uppercase"
              style={{
                fontFamily: "'Poppins', sans-serif",
                color: theme.accentColor,
                opacity: 0.75,
              }}
            >
              by {poem.author}
            </p>
          </div>

          {/* Divider */}
          <div
            className="mb-8 w-12"
            style={{ height: '1px', background: `linear-gradient(90deg, ${theme.accentColor}50, transparent)` }}
          />

          {/* Stanzas */}
          <div className="flex flex-col gap-7">
            {poem.stanzas.map((lines, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                {lines.map((line, j) => (
                  <p
                    key={j}
                    style={{
                      fontFamily: theme.font,
                      color: theme.color,
                      fontSize: '15.5px',
                      lineHeight: '1.85',
                      letterSpacing: '0.01em',
                      margin: 0,
                      fontStyle: line.trim().startsWith('"') ? 'italic' : 'normal',
                    }}
                  >
                    {line}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom accent bar */}
        <div style={{ height: '1px', background: `linear-gradient(90deg, transparent, ${theme.accentColor}30, transparent)` }} />
      </div>
    </div>
  );
}
