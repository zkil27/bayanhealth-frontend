import { FolkMosaicBand } from "./FolkMosaicBand";

/**
 * Framed Filipino folk-geometric backdrop for the Auth routes (`/signIn`,
 * `/signUp`, `/confirm`, `/forgot-password`).
 *
 * Replaces plain CSS circles with a crisp, joyful partition-composition mosaic
 * hugging the outer viewport corners on desktop (`sm+`) while keeping a calm,
 * uncluttered Cream/Dark ground behind the centered `AuthBox`. On phones, a
 * narrow geometric crown ribbon sits cleanly along the top edge.
 */
export function AuthFolkCanvas() {
  return (
    <div
      aria-hidden="true"
      data-slot="auth-folk-canvas"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Mobile top geometric crown */}
      <FolkMosaicBand
        variant="divider"
        className="absolute inset-x-0 top-0 h-2 sm:hidden"
      />

      {/* Desktop Left Architectural Pillar (Top-Left Araw + Leaf Stack) */}
      <svg
        viewBox="0 0 220 420"
        fill="none"
        className="absolute -left-6 top-14 hidden h-[380px] w-[200px] opacity-90 dark:opacity-55 sm:block lg:left-0 lg:h-[420px] lg:w-[220px]"
      >
        {/* Row 1: Giant Araw sunburst quadrant */}
        <rect x="0" y="0" width="110" height="110" rx="18" fill="var(--folk-sun-bg)" />
        <path d="M0 110 A96 96 0 0 1 96 14 L96 110 Z" fill="var(--folk-sun-accent)" />
        <path d="M0 110 A64 64 0 0 1 64 46 L64 110 Z" fill="var(--folk-coral-accent)" />
        <circle cx="34" cy="78" r="18" fill="var(--cream-100)" />

        {/* Row 1 right mini-tile: Sampaguita bloom */}
        <rect x="120" y="14" width="64" height="64" rx="14" fill="var(--navy-700)" />
        <circle cx="152" cy="34" r="9" fill="var(--cream-100)" />
        <circle cx="152" cy="58" r="9" fill="var(--cream-100)" />
        <circle cx="140" cy="46" r="9" fill="var(--cream-100)" />
        <circle cx="164" cy="46" r="9" fill="var(--cream-100)" />
        <circle cx="152" cy="46" r="6" fill="var(--folk-sun-accent)" />

        {/* Row 2: Alon scalloped sea-tile column */}
        <rect x="0" y="122" width="110" height="110" rx="18" fill="var(--teal-700)" />
        <path d="M0 177 A27.5 27.5 0 0 1 55 177 Z" fill="var(--folk-lagoon-accent)" />
        <path d="M55 177 A27.5 27.5 0 0 1 110 177 Z" fill="var(--navy-700)" />
        <path d="M0 232 A55 55 0 0 1 110 232 Z" fill="var(--navy-700)" />
        <path d="M22 232 A33 33 0 0 1 88 232 Z" fill="var(--teal-300)" />

        {/* Row 2 right mini-tile: Coral diamond */}
        <rect x="120" y="122" width="44" height="44" rx="12" fill="var(--folk-coral-bg)" />
        <polygon points="142,128 156,144 142,160 128,144" fill="var(--folk-coral-accent)" />

        {/* Row 3: Dahon geometric leaf stack */}
        <rect x="0" y="244" width="84" height="124" rx="18" fill="var(--folk-lagoon-bg)" />
        <path d="M0 286 A42 42 0 0 1 42 244 L42 286 Z" fill="var(--folk-lagoon-accent)" />
        <path d="M84 286 A42 42 0 0 0 42 244 L42 286 Z" fill="var(--teal-700)" />
        <path d="M0 328 A42 42 0 0 1 42 286 L42 328 Z" fill="var(--teal-700)" />
        <path d="M84 328 A42 42 0 0 0 42 286 L42 328 Z" fill="var(--navy-700)" />
        <path d="M0 368 A42 42 0 0 1 42 328 L42 368 Z" fill="var(--folk-berry-accent)" />
        <circle cx="63" cy="348" r="10" fill="var(--folk-sun-accent)" />
      </svg>

      {/* Desktop Right Architectural Cluster (Bottom-Right Quilt & Parol Star) */}
      <svg
        viewBox="0 0 240 420"
        fill="none"
        className="absolute -right-6 bottom-6 hidden h-[360px] w-[210px] opacity-90 dark:opacity-55 sm:block lg:right-0 lg:h-[420px] lg:w-[240px]"
      >
        {/* Top floating pill tile */}
        <rect x="130" y="20" width="88" height="48" rx="14" fill="var(--folk-berry-bg)" />
        <circle cx="154" cy="44" r="12" fill="var(--folk-berry-accent)" />
        <polygon points="192,30 206,44 192,58 178,44" fill="var(--folk-sun-accent)" />

        {/* Middle right: Parol / Sea-Star Quilt Tile */}
        <rect x="110" y="80" width="130" height="130" rx="20" fill="var(--navy-700)" />
        <path d="M175 96 L189 131 L224 145 L189 159 L175 194 L161 159 L126 145 L161 131 Z" fill="var(--folk-coral-accent)" />
        <circle cx="175" cy="145" r="14" fill="var(--folk-sun-accent)" />
        <circle cx="175" cy="145" r="6" fill="var(--navy-700)" />
        <circle cx="132" cy="102" r="7" fill="var(--teal-400)" />
        <circle cx="218" cy="188" r="7" fill="var(--folk-lagoon-accent)" />

        {/* Bottom-left companion tile */}
        <rect x="28" y="280" width="70" height="70" rx="16" fill="var(--folk-teal-bg)" />
        <path d="M28 350 A70 70 0 0 1 98 280 L98 350 Z" fill="var(--teal-700)" />
        <circle cx="72" cy="324" r="12" fill="var(--folk-sun-accent)" />

        {/* Bottom-right vibrant wave + sunburst mosaic */}
        <rect x="110" y="222" width="130" height="176" rx="20" fill="var(--teal-750)" />
        <path d="M110 310 A65 65 0 0 1 240 310 Z" fill="var(--folk-sun-accent)" />
        <path d="M134 310 A41 41 0 0 1 216 310 Z" fill="var(--folk-coral-accent)" />
        <circle cx="175" cy="310" r="18" fill="var(--cream-100)" />
        <path d="M110 398 A32.5 32.5 0 0 1 175 398 Z" fill="var(--folk-lagoon-accent)" />
        <path d="M175 398 A32.5 32.5 0 0 1 240 398 Z" fill="var(--navy-700)" />
      </svg>
    </div>
  );
}
