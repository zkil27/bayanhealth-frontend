import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AppLogoInHeader } from "@/components/primitives/Logo/AppLogo";

import { NAV_LINKS, SIGN_IN_CTA, WAITLIST_CTA } from "./content";
import { LandingButton, LandingOutlineLink } from "./LandingButton";
import { LandingMobileMenu } from "./LandingMobileMenu";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)";

export function LandingHeader() {
  // Solid card surface, not the cream page background: the design's nav sits on
  // `bg/surface` above a cream page, and that contrast is what separates the bar
  // from the hero behind it. Opaque rather than translucent for the same reason
  // — a blurred, semi-transparent bar picks up the cream scrolling under it and
  // the separation disappears.
  //
  // One solid action: the waitlist button, with "Sign in" beside it as an
  // outline button for returning patients and doctors (there was no way to
  // sign in from `/` before). On phones both move into the menu sheet, and the
  // waitlist also sits in the bottom bar (LandingStickyCta), so the 360px
  // header holds only the logo and the menu trigger without crowding.
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-(--border-default) bg-(--surface-card)">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className={`inline-flex min-h-12 items-center justify-center rounded-md transition-opacity hover:opacity-80 ${focusRing}`}
        >
          <AppLogoInHeader />
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Text links from `md`: between 640 and 768px the bar holds the
              logo, both buttons and the menu trigger, and the links live in the
              menu sheet. */}
          <div className="hidden md:flex md:items-center md:gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                // The underline grows from the left on hover/focus — a transform,
                // so it animates cheaply and reverses on the way out.
                className={`relative inline-flex min-h-12 items-center rounded-md px-3 text-sm font-medium text-(--text-muted) transition-colors after:absolute after:inset-x-3 after:bottom-2.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-current after:transition-transform after:duration-200 after:ease-out hover:text-(--text-heading) hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none ${focusRing}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <LandingOutlineLink
            href={SIGN_IN_CTA.href}
            data-slot="landing-sign-in"
            className="hidden sm:inline-flex"
          >
            {SIGN_IN_CTA.label}
          </LandingOutlineLink>

          <LandingButton
            href={WAITLIST_CTA.href}
            size="sm"
            className="hidden sm:inline-flex"
          >
            {WAITLIST_CTA.label}
            <ArrowRight className="size-4" aria-hidden />
          </LandingButton>

          <LandingMobileMenu />
        </div>
      </nav>
    </header>
  );
}
