// Loading state shaped like the real page so nothing jumps when data lands.
function Block({ className }: { className: string }) {
  return <div className={`shimmer bg-rule/70 ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-live="polite" className="pb-10 pt-8 lg:pt-12">
      <span className="sr-only">Loading the forecast</span>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" aria-hidden="true">
        <div className="lg:col-span-7 lg:pt-4">
          <Block className="h-4 w-48" />
          <Block className="mt-4 h-11 w-64 max-w-full" />
          <Block className="mt-2 h-4 w-40" />
          <Block className="mt-8 h-32 w-44" />
          <Block className="mt-6 h-5 w-full max-w-md" />
          <Block className="mt-2 h-5 w-3/4 max-w-sm" />
        </div>
        <div className="sheet h-72 lg:col-span-5 lg:h-auto" />
      </div>

      <div
        className="mt-10 grid grid-cols-2 gap-px border-y border-rule bg-rule sm:grid-cols-3 lg:grid-cols-6"
        aria-hidden="true"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="bg-paper px-4 py-5">
            <Block className="h-3 w-16" />
            <Block className="mt-3 h-7 w-14" />
            <Block className="mt-3 h-3 w-20" />
          </div>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8" aria-hidden="true">
        <div className="lg:col-span-3">
          <Block className="h-7 w-40" />
        </div>
        <Block className="h-56 lg:col-span-9" />
      </div>
    </div>
  );
}
