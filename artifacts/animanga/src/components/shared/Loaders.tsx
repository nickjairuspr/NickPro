import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden bg-card border border-border flex flex-col h-full">
      <Skeleton className="aspect-[2/3] w-full" />
      <div className="p-3 flex flex-col gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="mt-2 flex gap-1">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    </div>
  );
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-card border border-border rounded-xl">
      <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center mb-4">
        <span className="text-destructive font-bold text-xl">!</span>
      </div>
      <h3 className="text-lg font-semibold mb-2">Something went wrong</h3>
      <p className="text-muted-foreground text-sm mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function HeroSkeleton() {
  return <Skeleton className="w-full h-[50vh] md:h-[70vh] rounded-none md:rounded-b-3xl" />;
}
