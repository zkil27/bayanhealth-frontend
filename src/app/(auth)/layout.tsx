import { AppHeader } from "@/components/blocks/header/header";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Content-driven height with natural page scroll. This used to be
    // `h-dvh overflow-hidden`, which clipped the sign-up fields when the phone
    // keyboard opened or text zoom was 125%+. `overflow-clip` only trims the
    // decorative shapes; it does not create a scroll container.
    <div className="bg-satin relative flex min-h-dvh w-full flex-col overflow-clip">
      {/*
        Decorative brand shapes, peeking off the edges — purely presentational.
        Hidden below `sm`: there is no room to keep them clear of the card's
        content at narrow widths without overlapping it.
      */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -left-16 hidden size-72 rounded-full border-28 border-(--surface-brand)/80 sm:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-16 bottom-40 hidden size-16 rounded-full bg-(--action-primary) sm:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -bottom-16 hidden size-48 rounded-full bg-(--action-primary) sm:block"
      />

      {/* In flow, not sticky: a transparent sticky bar would sit over the
          card's fields once the page scrolls. */}
      <AppHeader className="static shrink-0 border-transparent bg-transparent px-3 py-1 backdrop-blur-none sm:px-6 sm:py-2" />
      <div className="relative flex w-full flex-1 flex-col items-center justify-center px-3 pt-1 pb-6 sm:px-4 sm:pt-3 sm:pb-12">
        {children}
      </div>
    </div>
  );
}
