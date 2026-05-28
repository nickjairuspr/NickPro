export function CardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden bg-card border border-border flex flex-col">
      <div className="aspect-poster w-full skeleton-green" />
      <div className="p-3 flex flex-col gap-2">
        <div className="h-4 w-full skeleton-green rounded-md" />
        <div className="h-4 w-2/3 skeleton-green rounded-md" />
        <div className="mt-1 flex gap-1">
          <div className="h-4 w-14 skeleton-green rounded-sm" />
          <div className="h-4 w-14 skeleton-green rounded-sm" />
        </div>
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="w-full h-[60vh] md:h-[85vh] skeleton-green" />
  );
}

export function DetailSkeleton() {
  return (
    <div className="w-full">
      <div className="w-full h-[40vh] skeleton-green" />
      <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col md:flex-row gap-8 -mt-24">
        <div className="w-44 h-64 md:w-60 md:h-88 skeleton-green rounded-xl shrink-0 mx-auto md:mx-0" />
        <div className="flex flex-col gap-4 flex-1 pt-16">
          <div className="h-10 w-2/3 skeleton-green rounded-lg" />
          <div className="h-5 w-1/3 skeleton-green rounded-md" />
          <div className="h-24 w-full skeleton-green rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function EpisodeSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-14 w-full skeleton-green rounded-lg" />
      ))}
    </div>
  );
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-card border border-border rounded-xl">
      <div className="w-12 h-12 rounded-full bg-destructive/10 border border-destructive/30 flex items-center justify-center mb-4">
        <span className="text-destructive font-bold text-xl">!</span>
      </div>
      <h3 className="text-lg font-semibold mb-2">Something went wrong</h3>
      <p className="text-muted-foreground text-sm mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 btn-primary rounded-lg text-sm"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
