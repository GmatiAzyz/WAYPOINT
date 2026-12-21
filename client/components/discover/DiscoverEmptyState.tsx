"use client";

export default function DiscoverEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-4">
      <div className="w-full max-w-sm space-y-3">
        {[0, 1, 2].map((ticket) => (
          <div
            key={ticket}
            className="relative h-19 border border-[#D8D4C6] bg-[#F7F5EB]"
          >
            {/* Left and right semicircular cutouts */}
            {/* Left notch */}
            <span className="absolute -left-2.25 top-1/2 z-10 size-4.5 -translate-y-1/2 rounded-full bg-[#F1EFE4]">
              <span className="absolute inset-0 rounded-full border border-[#D8D4C6] [clip-path:inset(0_0_0_50%)]" />
            </span>

            {/* Right notch */}
            <span className="absolute -right-2.25 top-1/2 z-10 size-4.5 -translate-y-1/2 rounded-full bg-[#F1EFE4]">
              <span className="absolute inset-0 rounded-full border border-[#D8D4C6] [clip-path:inset(0_50%_0_0)]" />
            </span>

            {/* Dashed vertical ticket perforation */}
            <div className="absolute inset-y-3 left-1/2 border-l border-dashed border-[#CFCABC]" />

            {/* Subtle ticket details */}
            <div className="flex h-full items-center justify-between px-7">
              <div className="space-y-2">
                <div className="h-1.25 w-24 bg-[#E3DFD2]" />
                <div className="h-1 w-14 bg-[#ECE8DD]" />
              </div>

              <div className="space-y-2">
                <div className="h-1.25 w-12 bg-[#E3DFD2]" />
                <div className="h-1 w-8 bg-[#ECE8DD]" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 text-center">
        <p className="text-sm font-semibold text-forest">
          Your next journey starts here
        </p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
          Choose your starting point and destination to explore available
          routes.
        </p>
      </div>
    </div>
  );
}
