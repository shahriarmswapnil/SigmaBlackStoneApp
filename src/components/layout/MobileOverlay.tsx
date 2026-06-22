'use client';

/**
 * MobileOverlay — Full-viewport overlay shown when viewport width is below 1024px.
 *
 * Renders a blocking overlay that prevents interaction with the underlying application,
 * recommending the user switch to a desktop screen.
 *
 * Uses Tailwind's `lg:hidden` breakpoint (1024px) to show only on small viewports.
 */
export default function MobileOverlay() {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-citco-navy lg:hidden"
      aria-live="assertive"
      role="alert"
    >
      <div className="flex flex-col items-center text-center px-8 max-w-md">
        {/* Desktop icon */}
        <svg
          className="w-16 h-16 text-citco-gold mb-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>

        <h1 className="text-xl font-bold text-white mb-4">
          Desktop Viewing Recommended
        </h1>

        <p className="text-white/80 text-sm leading-relaxed">
          This application is optimized for desktop viewing. Please use a screen
          width of 1024px or greater for the best experience.
        </p>

        <div className="mt-6 px-4 py-2 rounded bg-citco-gold/20 border border-citco-gold/40">
          <span className="text-citco-gold text-xs font-medium">
            Minimum width: 1024px
          </span>
        </div>
      </div>
    </div>
  );
}
