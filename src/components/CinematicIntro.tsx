import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ChevronsRight } from 'lucide-react';

interface CinematicIntroProps {
  onComplete: () => void;
}

const TOTAL_MS = 7600;

/**
 * Single continuous photorealistic cinema shot — ZERO image cuts, ZERO slideshow,
 * ZERO logo. Stays entirely inside `scene-02-countdown.jpg` (the monumental
 * brass-and-obsidian Chrono Chamber) and brings it alive with:
 *  - Smooth continuous camera dolly opening from an optical iris straight toward the vault
 *  - Real-time Canvas 2D volumetric sunlit dust motes + low-lying rolling floor mist
 *  - Breathing diagonal skylight god-rays aligned with the upper oculus
 *  - Live energizing crimson light streaks surging down the marble floor into the arch
 *  - Subtle teal rim pulses warming the left & right colossal brass rings (desktop/tablet)
 *  - Monumental pure-white "ADVAYA" wordmark materializing organically inside the vault
 *  - Seamless high-exposure push-through dissolve straight into the live homepage
 */
export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [stage, setStage] = useState<'awaken' | 'ignite' | 'title' | 'enter'>('awaken');
  const [exiting, setExiting] = useState(false);
  const doneRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const stageLayerRef = useRef<HTMLDivElement | null>(null);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    window.setTimeout(onComplete, 650);
  };

  // Timeline choreography (one uninterrupted living shot)
  useEffect(() => {
    const img = new Image();
    img.src = '/assets/scene-02-countdown.jpg';

    const timers: number[] = [
      window.setTimeout(() => setStage('ignite'), 1800), // Vault flare + floor energy surge
      window.setTimeout(() => setStage('title'), 3300),  // "ADVAYA" emerges from mist inside the vault
      window.setTimeout(() => setStage('enter'), 6350),  // Camera rushes through the luminous arch
      window.setTimeout(() => finish(), TOTAL_MS),       // Seamless dissolve to Stop 01
    ];

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('keydown', onKey);
    };
  }, [onComplete]);

  // Subtle camera parallax on mouse move (desktop)
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  // Real-time Canvas 2D: floating sunlit dust motes + rising vault sparks + drifting low floor mist
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const moteCount = w < 640 ? 48 : 88;
    const motes = Array.from({ length: moteCount }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.14 - Math.random() * 0.34,
      alpha: 0.16 + Math.random() * 0.58,
      phase: Math.random() * Math.PI * 2,
      // Warm amber sunlight motes + cool teal vault specks
      tint: i % 5 === 0 ? '140, 245, 252' : i % 7 === 0 ? '255, 118, 96' : '255, 224, 170',
    }));

    const mistCount = w < 640 ? 6 : 9;
    const mists = Array.from({ length: mistCount }, (_, i) => ({
      x: (i / mistCount) * w * 1.3 - w * 0.15,
      y: h * (0.62 + Math.random() * 0.32),
      rx: Math.max(220, w * (0.28 + Math.random() * 0.18)),
      ry: Math.max(60, h * (0.09 + Math.random() * 0.06)),
      speed: 0.18 + Math.random() * 0.22,
      dir: i % 2 === 0 ? 1 : -1,
      alpha: 0.055 + Math.random() * 0.05,
    }));

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const energyBoost = Math.min(1, Math.max(0, (elapsed - 1.5) / 2.8));

      // Smooth pointer parallax applied directly to background plate for 3D depth
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.045;
      p.y += (p.ty - p.y) * 0.045;
      if (stageLayerRef.current) {
        stageLayerRef.current.style.transform = `translate3d(${(-p.x * 12).toFixed(1)}px, ${(-p.y * 8).toFixed(1)}px, 0)`;
      }

      ctx.clearRect(0, 0, w, h);

      // Low-lying sunlit mist drifting across the obsidian marble floor
      ctx.save();
      for (const m of mists) {
        m.x += m.speed * m.dir;
        if (m.x > w + m.rx) m.x = -m.rx;
        if (m.x < -m.rx) m.x = w + m.rx;

        const g = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, m.rx);
        g.addColorStop(0, `rgba(180, 218, 224, ${m.alpha * (1 + energyBoost * 0.35)})`);
        g.addColorStop(0.55, `rgba(140, 175, 190, ${m.alpha * 0.45})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Volumetric dust motes drifting lazily upward through the oculus sunbeams
      for (const pt of motes) {
        pt.x += pt.vx + Math.sin(elapsed * 0.6 + pt.phase) * 0.16;
        pt.y += pt.vy * (1 + energyBoost * 0.9);

        // Gently draw particles subtly inward toward the glowing central vault as it awakens
        if (energyBoost > 0.1) {
          const dx = w * 0.5 - pt.x;
          const dy = h * 0.52 - pt.y;
          pt.x += dx * 0.00055 * energyBoost;
          pt.y += dy * 0.00045 * energyBoost;
        }

        if (pt.y < -10) {
          pt.y = h + 10;
          pt.x = Math.random() * w;
        }
        if (pt.x < -10) pt.x = w + 10;
        if (pt.x > w + 10) pt.x = -10;

        const twinkle = 0.6 + Math.sin(elapsed * 2.1 + pt.phase) * 0.4;
        const a = pt.alpha * twinkle * (0.75 + energyBoost * 0.6);

        const rg = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r * 3.4);
        rg.addColorStop(0, `rgba(${pt.tint}, ${Math.min(1, a)})`);
        rg.addColorStop(0.45, `rgba(${pt.tint}, ${Math.min(1, a * 0.35)})`);
        rg.addColorStop(1, `rgba(${pt.tint}, 0)`);
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  const isEnergized = stage === 'ignite' || stage === 'title' || stage === 'enter';
  const showTitle = stage === 'title' || stage === 'enter';
  const isEntering = stage === 'enter';

  return createPortal(
    <motion.div
      initial={{ opacity: 1 }}
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="ADVAYA '27 Cinematic Opening"
      className="fixed inset-0 z-[100] h-[100dvh] w-full bg-[#040304] overflow-hidden select-none flex items-center justify-center"
    >
      {/* Parallax container wrapping the SINGLE continuous photograph + aligned light effects */}
      <div
        ref={stageLayerRef}
        className="absolute -inset-6 will-change-transform"
      >
        {/* Continuous One-Take Camera Dolly straight into the Chrono Chamber */}
        <motion.div
          initial={{
            clipPath: 'circle(10% at 50% 50%)',
            scale: 1.16,
            filter: 'brightness(0.42) contrast(1.1)',
          }}
          animate={
            isEntering
              ? {
                  clipPath: 'circle(120% at 50% 50%)',
                  scale: 1.56,
                  filter: 'brightness(1.38) contrast(1.06)',
                }
              : isEnergized
                ? {
                    clipPath: 'circle(110% at 50% 50%)',
                    scale: 1.18,
                    filter: 'brightness(1.06) contrast(1.08)',
                  }
                : {
                    clipPath: 'circle(82% at 50% 50%)',
                    scale: 1.04,
                    filter: 'brightness(0.92) contrast(1.08)',
                  }
          }
          transition={{
            clipPath: { duration: 1.9, ease: [0.16, 1, 0.3, 1] },
            scale: isEntering
              ? { duration: 1.25, ease: [0.65, 0, 0.35, 1] }
              : { duration: 4.5, ease: [0.22, 1, 0.36, 1] },
            filter: { duration: 1.3, ease: 'easeOut' },
          }}
          className="relative w-full h-full"
        >
          <img
            src="/assets/scene-02-countdown.jpg"
            alt=""
            draggable={false}
            className="w-full h-full object-cover object-center"
          />

          {/* 1. Living diagonal volumetric sun-shafts streaming from the upper oculus */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.14 }}
            animate={{
              opacity: isEntering ? [0.42, 0.68] : isEnergized ? [0.22, 0.42, 0.28] : [0.14, 0.26, 0.18],
            }}
            transition={{ duration: 4.2, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{
              background:
                'conic-gradient(from 168deg at 50% -6%, transparent 0deg, rgba(255, 222, 162, 0.24) 8deg, transparent 16deg, rgba(255, 210, 140, 0.18) 23deg, transparent 34deg)',
            }}
          />

          {/* 2. Subtle energizing teal rim glow along the colossal left & right brass rings (tablet/desktop) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: isEnergized ? 0.58 : 0.12 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="pointer-events-none hidden md:block absolute left-[11%] top-[24%] w-[18%] h-[52%] rounded-full border-[1.5px] border-[#00E5EE]/65 shadow-[0_0_28px_rgba(0,229,238,0.45),inset_0_0_22px_rgba(0,229,238,0.28)]"
            style={{ transform: 'perspective(900px) rotateY(68deg)' }}
          />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: isEnergized ? 0.58 : 0.12 }}
            transition={{ duration: 1.6, delay: 0.15, ease: 'easeOut' }}
            className="pointer-events-none hidden md:block absolute right-[11%] top-[24%] w-[18%] h-[52%] rounded-full border-[1.5px] border-[#00E5EE]/65 shadow-[0_0_28px_rgba(0,229,238,0.45),inset_0_0_22px_rgba(0,229,238,0.28)]"
            style={{ transform: 'perspective(900px) rotateY(-68deg)' }}
          />

          {/* 3. Live surging crimson energy pulses racing down the marble floor toward the arch */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] overflow-hidden"
            style={{ perspective: '420px' }}
          >
            <div
              className="relative w-full h-full flex justify-center gap-12 sm:gap-24"
              style={{ transform: 'rotateX(72deg)', transformOrigin: '50% 100%' }}
            >
              {[0, 1, 2].map((i) => (
                <div key={i} className="relative w-[3px] sm:w-[4px] h-full bg-[#6B0F0E]/35 overflow-hidden">
                  <motion.div
                    initial={{ y: '110%', opacity: 0 }}
                    animate={
                      isEnergized
                        ? { y: ['110%', '-120%'], opacity: [0, 1, 1, 0] }
                        : { y: '110%', opacity: 0 }
                    }
                    transition={{
                      duration: 1.65,
                      delay: i * 0.34,
                      repeat: Infinity,
                      repeatDelay: 0.35,
                      ease: [0.32, 0.72, 0, 1],
                    }}
                    className="absolute inset-x-0 h-28 bg-gradient-to-t from-transparent via-[#FF4545] to-[#FFE8D2] shadow-[0_0_18px_rgba(255,58,48,0.95)]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4. Deep central vault awakening core light (blooms right inside the dark arch!) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.55 }}
            animate={
              isEntering
                ? { opacity: 0.92, scale: 2.35 }
                : isEnergized
                  ? { opacity: [0.42, 0.68, 0.52], scale: [0.95, 1.08, 1] }
                  : { opacity: 0.14, scale: 0.7 }
            }
            transition={
              isEntering
                ? { duration: 1.15, ease: [0.65, 0, 0.35, 1] }
                : { duration: 2.4, ease: 'easeOut' }
            }
            className="pointer-events-none absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-[22rem] h-[22rem] sm:w-[34rem] sm:h-[34rem] rounded-full mix-blend-screen"
            style={{
              background:
                'radial-gradient(circle, rgba(220, 252, 255, 0.68) 0%, rgba(0, 200, 214, 0.34) 24%, rgba(200, 38, 34, 0.18) 52%, transparent 74%)',
            }}
          />

          {/* Horizontal optical anamorphic flare igniting deep inside the archway */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              isEntering
                ? { scaleX: 2.2, opacity: 0.85 }
                : isEnergized
                  ? { scaleX: [0, 1.15, 0.82], opacity: [0, 0.85, 0.45] }
                  : { scaleX: 0, opacity: 0 }
            }
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[72vw] sm:w-[46vw] max-w-2xl h-[1.5px] bg-gradient-to-r from-transparent via-[#D8FBFF] to-transparent shadow-[0_0_26px_rgba(0,229,238,0.9)] mix-blend-screen"
          />
        </motion.div>
      </div>

      {/* Real-time volumetric sunlit dust motes + low rolling chamber mist */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
      />

      {/* Deep theatrical lens vignette anchoring the chamber */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 50%, transparent 32%, rgba(4, 3, 4, 0.84) 100%)',
        }}
      />

      {/* Fine 35mm cinema film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 film-grain opacity-[0.065]"
      />

      {/* Monumental title emerging organically from inside the illuminated chamber arch (NO logo!) */}
      {showTitle && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={
            isEntering
              ? { opacity: 0, scale: 1.24, filter: 'blur(6px)' }
              : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={
            isEntering
              ? { duration: 0.85, ease: [0.65, 0, 0.35, 1] }
              : { duration: 1.15, ease: [0.16, 1, 0.3, 1] }
          }
          className="relative z-20 flex flex-col items-center text-center px-6"
        >
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.86, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="font-mono text-[9.5px] sm:text-[11px] font-medium uppercase tracking-[0.3em] sm:tracking-[0.42em] text-[#E6DDD0] mb-2 sm:mb-3 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
          >
            Government Engineering College Idukki
          </motion.span>

          <h1
            className="font-display font-black uppercase whitespace-nowrap leading-[0.84] tracking-[0.08em] sm:tracking-[0.12em] pl-[0.08em] sm:pl-[0.12em] text-[clamp(3.6rem,16vw,8.4rem)] text-white"
            style={{
              textShadow:
                '0 12px 42px rgba(0,0,0,0.95), 0 0 38px rgba(0,229,238,0.28), 0 0 90px rgba(220,38,38,0.18)',
            }}
          >
            ADVAYA
          </h1>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 0.75 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 sm:mt-5 h-[1px] w-36 sm:w-56 bg-gradient-to-r from-transparent via-[#F4EAD5]/85 to-transparent"
          />

          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 0.82, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-3 sm:mt-4 font-mono text-[10px] sm:text-xs uppercase tracking-[0.26em] sm:tracking-[0.34em] text-[#F4EAD5] drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
          >
            March 14, 2027
          </motion.span>
        </motion.div>
      )}

      {/* Subtle warm-cyan bloom flash as camera rushes through the vault into the live site */}
      {isEntering && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.32, 0.78] }}
          transition={{ duration: 1.15, ease: [0.65, 0, 0.35, 1] }}
          className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(circle_at_50%_52%,rgba(220,250,255,0.9)_0%,rgba(20,14,18,0.95)_78%)]"
        />
      )}

      {/* Signature angled crimson SKIP INTRO » button */}
      <button
        type="button"
        onClick={finish}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-[110] inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 sm:px-6 py-2 bg-[#C81B1B] hover:bg-[#E02424] text-white font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] skew-x-[-12deg] shadow-[0_8px_28px_rgba(200,27,27,0.45)] border border-white/20 transition-all"
      >
        <span className="skew-x-[12deg] inline-flex items-center gap-1">
          Skip Intro
          <ChevronsRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </button>
    </motion.div>,
    document.body
  );
}
