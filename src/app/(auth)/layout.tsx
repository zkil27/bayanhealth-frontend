import { AppHeader } from "@/components/blocks/header/header";
import { AuthFolkCanvas } from "@/components/primitives/FilipinoPattern";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-satin relative flex min-h-dvh w-full flex-col">
      {/* Scrolls as one page: a fixed-height, overflow-hidden shell clipped tall
          sign-up steps, worst with the on-screen keyboard open. */}
      <AuthFolkCanvas />

      <AppHeader className="relative z-10 border-transparent bg-transparent backdrop-blur-none shrink-0 py-1 px-3 sm:py-2 sm:px-6" />
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-0 pt-1 sm:px-4 sm:py-3">
        {children}
      </div>
    </div>
  );
}
