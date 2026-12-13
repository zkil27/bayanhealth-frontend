import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading shape for the booking forms (on-demand and doctor booking):
 * a large title, two field blocks and the bottom dock, so the screen does
 * not jump when the real form arrives. Replaces the bare "Loading..." text.
 */
export function BookingFormLoading() {
  return (
    <div
      role="status"
      aria-label="Loading booking form"
      className="flex min-h-full w-full flex-col gap-5 px-4 pt-[calc(env(safe-area-inset-top,0px)+4.5rem)] sm:px-6 md:px-8 lg:pr-8 lg:pl-[18rem]"
    >
      <Skeleton variant="shimmer" className="h-9 w-2/3" />
      <div className="flex flex-col gap-3 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4">
        <Skeleton variant="shimmer" className="h-5 w-1/2" />
        <Skeleton variant="shimmer" className="h-12 w-full rounded-(--m-radius-md)" />
        <Skeleton variant="shimmer" className="mt-2 h-5 w-1/3" />
        <div className="grid grid-cols-3 gap-2">
          <Skeleton variant="shimmer" className="h-12 rounded-(--radius-pill)" />
          <Skeleton variant="shimmer" className="h-12 rounded-(--radius-pill)" />
          <Skeleton variant="shimmer" className="h-12 rounded-(--radius-pill)" />
        </div>
      </div>
      <Skeleton variant="shimmer" className="h-32 w-full rounded-(--m-radius-lg)" />
      <Skeleton variant="shimmer" className="mt-auto mb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] h-14 w-full rounded-(--radius-pill)" />
    </div>
  );
}
