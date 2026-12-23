import React from 'react';

interface StudioShellProps {
  children: React.ReactNode;
  outerBackdrop?: string;
  isSolemn?: boolean;
}

/**
 * Mobile-first 100dvh canvas (360-430px full bleed with zero horizontal overflow).
 * On desktop viewports (md+), centers the greeting studio inside an elegant phone-shaped frame.
 */
export function StudioShell({ children, outerBackdrop, isSolemn = false }: StudioShellProps) {
  return (
    <div
      className="relative min-h-dvh-safe w-full overflow-x-hidden flex items-center justify-center md:py-6 md:px-4"
      style={{
        background:
          outerBackdrop ||
          (isSolemn
            ? 'radial-gradient(circle at 50% 20%, #202328 0%, #101215 65%, #090a0c 100%)'
            : 'radial-gradient(circle at 20% 15%, #241920 0%, #110d12 52%, #070609 100%)'),
      }}
    >
      {/* Subtle ambient depth glow on desktop outside the phone frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block fixed inset-0 opacity-40"
        style={{
          background: isSolemn
            ? 'radial-gradient(ellipse at 50% 50%, rgba(210, 195, 165, 0.08) 0%, transparent 60%)'
            : 'radial-gradient(ellipse at 50% 50%, rgba(218, 180, 108, 0.14) 0%, transparent 58%)',
        }}
      />

      {/* Quiet studio brand mark tucked in the upper corner on wide desktops only */}
      <div className="hidden lg:flex fixed top-6 left-8 items-center gap-3 z-10 pointer-events-none select-none">
        <span
          className="text-xl tracking-[0.26em] uppercase"
          style={{
            fontFamily: "'Cinzel', Georgia, serif",
            color: isSolemn ? 'rgba(232,229,222,0.72)' : 'rgba(240,218,170,0.8)',
          }}
        >
          Velora
        </span>
      </div>

      {/* Main viewport container: full 100dvh on phones, phone-shaped frame on desktop */}
      <main
        className="relative w-full h-dvh-safe md:w-[412px] md:h-[min(860px,calc(100dvh-48px))] md:max-h-[860px] md:rounded-[40px] md:phone-frame-shadow overflow-hidden flex flex-col"
        style={{ contain: 'layout paint' }}
      >
        {/* Fine screen grain overlay */}
        <div aria-hidden="true" className="grain-overlay absolute inset-0 z-50 pointer-events-none" />
        {children}
      </main>
    </div>
  );
}
