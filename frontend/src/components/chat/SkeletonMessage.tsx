export default function SkeletonMessage() {
  return (
    <div className="flex justify-start mb-4 msg-enter">
      <div className="flex items-end gap-2 max-w-[70%]">
        <div
          className="skeleton w-6 h-6 rounded-lg flex-shrink-0"
          style={{ background: 'rgba(16,185,129,0.08)' }}
        />
        <div
          className="rounded-2xl rounded-tl-sm px-4 py-3 flex flex-col gap-2.5"
          style={{ background: 'rgba(16,10,4,0.78)', border: '1px solid rgba(16,185,129,0.08)', minWidth: '180px' }}
        >
          <div className="skeleton h-3 rounded-md w-48" />
          <div className="skeleton h-3 rounded-md w-36" />
          <div className="skeleton h-3 rounded-md w-44" />
        </div>
      </div>
    </div>
  );
}
