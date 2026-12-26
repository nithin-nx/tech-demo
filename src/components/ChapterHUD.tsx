import { ChevronLeft, ChevronRight } from 'lucide-react';

export const STORY_STOPS = [
  { id: 'portal', label: 'PORTAL', code: '01' },
  { id: 'campus-3d', label: '3D CAMPUS', code: '02' },
  { id: 'countdown', label: 'CHRONO', code: '03' },
  { id: 'brochure', label: 'TRANSMISSION', code: '04' },
  { id: 'memories', label: 'MEMORIES', code: '05' },
  { id: 'highlights', label: 'TEASER', code: '06' },
  { id: 'faq', label: 'CODEX', code: '07' },
  { id: 'contact', label: 'COMMS', code: '08' },
] as const;

interface ChapterHUDProps {
  activeIndex: number;
  onJumpTo: (idx: number) => void;
}

/**
 * Bottom-right chapter stepper (< STOP 01 / 08 >) synced directly with the
 * stop-to-stop smooth scroll controller.
 */
export function ChapterHUD({ activeIndex, onJumpTo }: ChapterHUDProps) {
  const current = STORY_STOPS[activeIndex] ?? STORY_STOPS[0];

  return (
    <div className="pointer-events-none fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-30 flex items-end justify-center sm:justify-end">
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-full bg-void/85 border border-parchment/20 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={() => onJumpTo(activeIndex - 1)}
          disabled={activeIndex <= 0}
          aria-label="Previous stop"
          className="w-9 h-9 sm:w-8 sm:h-8 rounded-full border border-parchment/20 flex items-center justify-center text-parchment hover:border-teal-arcane hover:text-teal-mist disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="px-2.5 sm:px-3 flex flex-col items-center leading-tight min-w-[74px] sm:min-w-[78px]">
          <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-parchment-muted">
            Stop
          </span>
          <span className="font-mono text-xs font-bold tabular-nums text-parchment-bright tracking-wider">
            {current.code}{' '}
            <span className="text-parchment-muted">/ 0{STORY_STOPS.length}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onJumpTo(activeIndex + 1)}
          disabled={activeIndex >= STORY_STOPS.length - 1}
          aria-label="Next stop"
          className="w-9 h-9 sm:w-8 sm:h-8 rounded-full border border-parchment/20 flex items-center justify-center text-parchment hover:border-teal-arcane hover:text-teal-mist disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
