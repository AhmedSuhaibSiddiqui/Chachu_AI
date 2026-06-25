export default function GridBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-grid animate-grid-glow" />
      <div className="absolute inset-0 bg-grid-vignette" />
    </div>
  );
}
