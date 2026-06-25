interface MarqueeProps {
  items: string[];
  reverse?: boolean;
  separator?: string;
  speed?: number;
  className?: string;
  itemClassName?: string;
  dotClassName?: string;
}

export default function Marquee({
  items,
  reverse = false,
  separator = '◆',
  speed = 30,
  className = '',
  itemClassName = 'text-[10px] font-semibold tracking-[0.18em] uppercase text-white/20',
  dotClassName = 'text-orange-500/30 text-[8px]',
}: MarqueeProps) {
  const doubled = [...items, ...items];

  return (
    <div className={`marquee-wrap ${className}`} aria-hidden="true">
      <div
        className="marquee-track"
        style={{
          animation: `${reverse ? 'marqueeReverse' : 'marquee'} ${speed}s linear infinite`,
        }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-3 px-3">
            <span className={itemClassName}>{item}</span>
            <span className={dotClassName}>{separator}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
