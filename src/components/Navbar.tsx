import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { AdvayaMark } from './AdvayaMark';

interface NavbarProps {
  onBrochureClick: () => void;
}

const NAV_LINKS = [
  { href: '#portal', label: 'Portal' },
  { href: '#campus-3d', label: '3D Campus' },
  { href: '#countdown', label: 'Chrono' },
  { href: '#brochure', label: 'Brochure' },
  { href: '#memories', label: 'Memories' },
  { href: '#highlights', label: 'Teaser' },
  { href: '#faq', label: 'Codex' },
  { href: '#contact', label: 'Comms' },
];

export function Navbar({ onBrochureClick }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-8 flex items-start justify-between gap-2 sm:gap-4 pt-[max(0.75rem,env(safe-area-inset-top))] lg:pt-0">
        {/* Left Brand Badge */}
        <a
          href="#portal"
          className="pointer-events-auto lg:mt-3.5 inline-flex items-center gap-2 sm:gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-arcane rounded-full pr-1 sm:pr-2 min-w-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full bg-void/75 border border-teal-arcane/55 backdrop-blur-md flex items-center justify-center group-hover:border-teal-arcane group-hover:shadow-[0_0_20px_rgba(0,229,238,0.45)] transition-all">
            <AdvayaMark variant="teal" className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="flex flex-col leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] min-w-0">
            <span className="font-display font-black text-lg sm:text-2xl uppercase tracking-[0.05em] sm:tracking-[0.06em] text-parchment-bright whitespace-nowrap">
              ADVAYA <span className="text-crimson-ember">&apos;27</span>
            </span>
            <span className="font-mono text-[8px] sm:text-[9px] tracking-[0.2em] sm:tracking-[0.22em] text-teal-mist uppercase whitespace-nowrap">
              GEC IDUKKI
            </span>
          </div>
        </a>

        {/* Center Chamfered Floating Navigation Deck (Techfest IIT Bombay inspired!) */}
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto hidden lg:flex items-center gap-6 xl:gap-8 px-12 py-3 chamfer-nav border-x border-b transition-all duration-300 ${
            scrolled
              ? 'bg-void/90 border-parchment/30 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.75)]'
              : 'bg-void/65 border-parchment/25 backdrop-blur-md'
          }`}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-parchment/85 hover:text-teal-mist transition-colors py-0.5 after:content-[''] after:absolute after:left-1/2 after:-translate-x-1/2 after:-bottom-1 after:h-[2px] after:w-0 after:bg-gradient-to-r after:from-crimson-glow after:to-teal-arcane hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Action Pill */}
        <div className="pointer-events-auto lg:mt-3.5 flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBrochureClick}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 rounded-full bg-gradient-to-r from-crimson-deep via-crimson to-crimson-bright border border-crimson-ember/70 backdrop-blur-md text-parchment-bright font-mono text-[9.5px] sm:text-[11px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] hover:border-teal-arcane hover:shadow-[0_0_24px_rgba(0,229,238,0.4)] transition-all whitespace-nowrap shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
          >
            <Download className="w-3.5 h-3.5 text-teal-mist shrink-0" aria-hidden="true" />
            <span>Brochure</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-parchment/30 bg-void/75 backdrop-blur-md text-parchment hover:border-teal-arcane transition-colors"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation"
            className="pointer-events-auto lg:hidden mx-3 sm:mx-4 mt-3 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-2xl bg-void/95 border border-parchment/25 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-4 sm:p-5 flex flex-col gap-0.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-1.5 border-b border-parchment/15 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] text-teal-mist">
              <span>{SITE_CONFIG.coordinates}</span>
              <span>{SITE_CONFIG.displayDate}</span>
            </div>
            {NAV_LINKS.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between py-2 px-2 rounded-lg font-display font-extrabold text-xl sm:text-2xl uppercase tracking-wide text-parchment hover:bg-crimson/25 hover:text-teal-mist transition-colors"
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-crimson-ember">0{i + 1}</span>
                  {link.label}
                </span>
                <ArrowUpRight className="w-4 h-4 text-parchment-muted" />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
