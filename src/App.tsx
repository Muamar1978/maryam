import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import maramStudioHero from './assets/images/maram_studio_hero_1798143666711.jpg';
import maramStudioAngle from './assets/images/maram_studio_angle_1798143668593.jpg';
import maramStudioBack from './assets/images/maram_studio_back_1798143668714.jpg';
import maramStudioSpine from './assets/images/maram_studio_spine_1798143669564.jpg';
import maramStudioPrint from './assets/images/maram_studio_print_1798143669289.jpg';

gsap.registerPlugin(ScrollTrigger);

// Studio-enhanced Maram Multipurpose Copy Paper photography faithful to uploaded packaging
const MARAM_PHOTOS = {
  front: maramStudioHero,
  angle: maramStudioAngle,
  back: maramStudioBack,
  spine: maramStudioSpine,
} as const;

type ViewId = keyof typeof MARAM_PHOTOS;
type PackId = 'single' | 'box' | 'case';

interface BagItem {
  pack: PackId;
  unitPrice: number;
  qty: number;
}

const VIEW_OPTIONS: { id: ViewId; label: string; isWide?: boolean; alt: string }[] = [
  {
    id: 'front',
    label: 'Front',
    alt: 'Maram Multipurpose Copy Paper A4 80 gsm 500 sheets front cover with rose-coral and silver chevron ribbons and GCC First Paper Mill seal',
  },
  {
    id: 'angle',
    label: 'Angle',
    isWide: true,
    alt: 'Maram Multipurpose Copy Paper ream shown at a three-quarter angle highlighting the diagonal rose chevron wrapper',
  },
  {
    id: 'back',
    label: 'Back Specs',
    alt: 'Back panel of Maram A4 copy paper showing Guaranteed & Sustainable Results, 9 print capability icons, IPM Ittihad Paper Mill details, and barcode 701575924325',
  },
  {
    id: 'spine',
    label: 'Spine',
    isWide: true,
    alt: 'Side spine of Maram A4 80 gsm 500 sheets ream showing folded protective corners',
  },
];

const SHOWCASE_STAGES: {
  src: string;
  alt: string;
  title: string;
  sub: string;
  isPortrait?: boolean;
}[] = [
  {
    src: maramStudioAngle,
    alt: 'Two stacked Maram Multipurpose Copy Paper A4 80 gsm reams on a slate stone plinth in soft studio daylight',
    title: 'Maram Multipurpose',
    sub: "A4 · 80 gsm · 500 sheets — GCC's First Paper Mill, Made in UAE",
  },
  {
    src: maramStudioPrint,
    alt: 'Freshly printed bright white A4 architectural sheets fanned beside a laser printer and Maram copy paper ream',
    title: 'Sharp Resolution',
    sub: 'Enhanced color and crisp charcoal blacks across laser, copier, and inkjet output',
  },
  {
    src: maramStudioSpine,
    alt: 'Four Maram A4 80 gsm 500 sheets reams neatly stacked spine-out on a matte white gallery shelf',
    title: 'Precision Sealed Pack',
    sub: 'Crisp diagonal chevron wrap with instant format and gsm shelf indexing',
  },
  {
    src: maramStudioBack,
    alt: 'Studio flat-lay of Maram back panel featuring Guaranteed & Sustainable Results, 9 plum print capability icons, and IPM Ittihad Paper Mill details',
    title: 'Guaranteed & Sustainable',
    sub: 'Nine verified print capabilities by IPM — Ittihad Paper Mill, Abu Dhabi',
    isPortrait: true,
  },
];

const PACK_OPTIONS: {
  id: PackId;
  label: string;
  shortLabel: string;
  sheets: string;
  price: number;
  scale: number;
}[] = [
  {
    id: 'single',
    label: '1 Ream (500 sheets)',
    shortLabel: '1 Ream · 500 sheets',
    sheets: '500',
    price: 6,
    scale: 0.96,
  },
  {
    id: 'box',
    label: 'Box of 5 Reams (2,500)',
    shortLabel: 'Box of 5 · 2,500 sheets',
    sheets: '2,500',
    price: 27,
    scale: 1.0,
  },
  {
    id: 'case',
    label: 'Case of 10 Reams (5,000)',
    shortLabel: 'Case of 10 · 5,000 sheets',
    sheets: '5,000',
    price: 52,
    scale: 1.04,
  },
];

// Exact 9 capabilities listed on the back of the uploaded Maram packaging
const MARAM_CAPABILITIES = [
  {
    label: '2-Sided Printing',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 10H6l3-3" />
        <path d="M7 14h11l-3 3" />
      </svg>
    ),
  },
  {
    label: 'Enhanced Color',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <circle cx="9.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="14.2" cy="9.5" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="14.8" cy="14" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="10" cy="14.5" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Jam-Free Printing',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
        <path d="M9 14l2 2 4-4" />
      </svg>
    ),
  },
  {
    label: 'Sharp Resolution',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Precise Contrast',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <line x1="4" y1="20" x2="20" y2="4" />
      </svg>
    ),
  },
  {
    label: 'Perfect Printing',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="9" y1="16" x2="14" y2="16" />
      </svg>
    ),
  },
  {
    label: 'Copier',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="8" width="16" height="9" rx="1.5" />
        <path d="M7 8V5h10v3" />
        <path d="M7 17v3h10v-3" />
      </svg>
    ),
  },
  {
    label: 'Laser',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9V4h12v5" />
        <rect x="3" y="9" width="18" height="7" rx="1.5" />
        <path d="M7 16h10v4H7z" />
      </svg>
    ),
  },
  {
    label: 'Inkjet',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9V4h12v5" />
        <rect x="3" y="9" width="18" height="7" rx="1.5" />
        <path d="M12 16v4" />
        <circle cx="17" cy="12" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [heroView, setHeroView] = useState<ViewId>('front');
  const [orderView, setOrderView] = useState<ViewId>('front');
  const [pack, setPack] = useState<PackId>('single');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const checkoutTimerRef = useRef<number | null>(null);
  const selectedPackRef = useRef<PackId>('single');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 11;
      targetRotX = -ny * 8;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 26,
          scale: 0.97,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
        checkoutTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 100);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const selectPack = (nextPack: PackId) => {
    selectedPackRef.current = nextPack;
    setPack(nextPack);
  };

  const cancelPendingCheckout = () => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
      setCheckedOut(false);
    }
    setOrderRef(null);
  };

  const addToBag = () => {
    cancelPendingCheckout();
    const activePack = selectedPackRef.current;
    const packMeta = PACK_OPTIONS.find((p) => p.id === activePack) ?? PACK_OPTIONS[0];
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.pack === activePack);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { pack: activePack, unitPrice: packMeta.price, qty: 1 }];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    cancelPendingCheckout();
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleCheckout = () => {
    if (checkedOut || bag.length === 0) return;
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
    }
    const refCode = `IPM-${Math.floor(1000 + Math.random() * 9000)}`;
    setCheckedOut(true);
    setOrderRef(refCode);
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      setBag([]);
      setCheckedOut(false);
    }, 1800);
  };

  const activeHeroMeta =
    VIEW_OPTIONS.find((v) => v.id === heroView) ?? VIEW_OPTIONS[0];
  const activeOrderMeta =
    VIEW_OPTIONS.find((v) => v.id === orderView) ?? VIEW_OPTIONS[0];
  const activePackMeta =
    PACK_OPTIONS.find((p) => p.id === pack) ?? PACK_OPTIONS[0];
  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
  );

  return (
    <>
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="Maram Home">
            <svg
              className="brand-mark"
              width="24"
              height="24"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="7" fill="#743E54" />
              <path
                d="M6 21L16 11L26 21"
                stroke="#DC6D78"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10.5 23.5L16 18L21.5 23.5"
                stroke="#F4F5F7"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Maram</span>
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#showcase" className="nav-link">
              Showcase
            </a>
            <a href="#compare" className="nav-link">
              Contrast
            </a>
            <a href="#craft" className="nav-link">
              Features
            </a>
            <a href="#order" className="nav-link">
              Order
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              id="theme-toggle"
              aria-label="Toggle color theme"
              title="Switch light or dark theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <svg
                id="theme-icon-sun"
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="128" cy="128" r="56" stroke="currentColor" strokeWidth="18" />
                <line x1="128" y1="24" x2="128" y2="44" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="128" y1="212" x2="128" y2="232" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="24" y1="128" x2="44" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="212" y1="128" x2="232" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="54" x2="68" y2="68" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="188" x2="202" y2="202" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="202" x2="68" y2="188" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="68" x2="202" y2="54" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              </svg>
              <svg
                id="theme-icon-moon"
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn"
              id="bag-trigger"
              aria-label={`Open order bag (${totalQty} items)`}
              onClick={() => setDrawerOpen(true)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="32"
                  y="72"
                  width="192"
                  height="144"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <path
                  d="M88 72V64a40 40 0 0 1 80 0v8"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <span className="bag-count" id="bag-count">
                {totalQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="kicker-line">
                Multipurpose Copy Paper · IPM Ittihad Paper Mill
              </span>
              <h1 className="hero-title">
                Guaranteed &amp;{' '}
                <span className="hero-title-accent">Sustainable</span> Results.
              </h1>
              <p className="hero-sub">
                Maram A4 80 gsm copy paper delivers jam-free 2-sided printing,
                enhanced color, and sharp resolution across copier, laser, and
                inkjet machines. Made in UAE at GCC&apos;s First Paper Mill.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  Order Maram A4
                </a>
                <a href="#showcase" className="btn btn-ghost">
                  View Packaging
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>

              <div className="meta-line">
                <span>A4 · 80 gsm</span>
                <span aria-hidden="true">·</span>
                <span>500 Sheets</span>
                <span aria-hidden="true">·</span>
                <span className="meta-laurel">Made in UAE</span>
                <span aria-hidden="true">·</span>
                <span>GCC&apos;s First Paper Mill</span>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="pack-tilt-wrap"
                ref={tiltWrapRef}
                id="pack-tilt-wrap"
              >
                <div className="pack-frame">
                  {failedImages[`hero-${heroView}`] ? (
                    <div className="img-fallback">
                      <span>Maram A4 · 80 gsm · 500 Sheets</span>
                    </div>
                  ) : (
                    <img
                      src={MARAM_PHOTOS[heroView]}
                      alt={activeHeroMeta.alt}
                      className={`pack-hero-img${activeHeroMeta.isWide ? ' is-wide' : ''}`}
                      id="hero-pack-img"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(`hero-${heroView}`)}
                    />
                  )}
                </div>
              </div>
              <div className="pack-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-swatches"
                role="tablist"
                aria-label="Inspect Maram packaging angles"
              >
                {VIEW_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    className={`swatch-btn${heroView === opt.id ? ' is-active' : ''}`}
                    aria-selected={heroView === opt.id}
                    onClick={() => setHeroView(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Angle Real Maram Packaging Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.title}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}${
                    stage.isPortrait ? ' is-portrait' : ''
                  }`}
                  data-index={i}
                >
                  {failedImages[`showcase-${i}`] ? (
                    <div className="img-fallback">
                      <span>{stage.title}</span>
                    </div>
                  ) : (
                    <img
                      src={stage.src}
                      alt={stage.alt}
                      className="showcase-img"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(`showcase-${i}`)}
                    />
                  )}
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Packaging showcase views"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`View ${i + 1}: ${stage.title}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Sharp Resolution & Precise Contrast Comparison */}
        <section id="compare" className="compare-section">
          <div className="container compare-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-maram">
                <img
                  src={maramStudioPrint}
                  alt="High-contrast print output on Maram A4 80 gsm paper beside a laser printer and Maram ream"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className="comparison-layer comparison-standard"
                id="comparison-standard"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 360ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={maramStudioPrint}
                  alt="Lower-contrast comparison simulating thin standard 70 gsm copy paper"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="compare-side-labels" aria-hidden="true">
                <span className="compare-corner-label">Standard 70 gsm</span>
                <span className="compare-corner-label">Maram 80 gsm</span>
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare standard 70 gsm paper and Maram 80 gsm paper"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 360ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="compare-copy">
              <span className="kicker-line">Print Clarity</span>
              <h2 className="section-title">
                Sharp resolution. Precise contrast.
              </h2>
              <p className="section-sub">
                Engineered for 2-sided printing and enhanced color reproduction
                without jams or bleed-through across everyday copier, laser, and
                inkjet workflows.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Paper comparison presets"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Standard 70 gsm
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Maram 80 gsm
                </button>
              </div>

              <div className="compare-metrics">
                <div className="metric-item">
                  <span className="metric-value">80 gsm</span>
                  <span className="metric-label">Multipurpose weight</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">500</span>
                  <span className="metric-label">Sheets per ream</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Exact 9 Maram Capabilities & IPM Mill Identity */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <span className="kicker-line">
                A quality product by IPM — Ittihad Paper Mill
              </span>
              <h2 className="section-title">
                Built for perfect printing, every sheet.
              </h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                {failedImages['bento-angle'] ? (
                  <div className="img-fallback">
                    <span>Maram Multipurpose Copy Paper</span>
                  </div>
                ) : (
                  <img
                    src={MARAM_PHOTOS.angle}
                    alt="Maram Multipurpose Copy Paper three-quarter studio view displaying rose chevron ribbons"
                    className="bento-img"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('bento-angle')}
                  />
                )}
                <div className="bento-footer">
                  <h3 className="bento-title">
                    Guaranteed &amp; Sustainable Results
                  </h3>
                  <p className="bento-sub">
                    Milled in Abu Dhabi, UAE at GCC&apos;s First Paper Mill for
                    consistent daily performance
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-capabilities reveal-tile">
                <div className="cap-heading">
                  <span>9 Printed Qualities</span>
                  <span className="cap-heading-meta">Maram A4</span>
                </div>
                <div className="cap-grid">
                  {MARAM_CAPABILITIES.map((cap) => (
                    <div key={cap.label} className="cap-item">
                      <div className="cap-circle">{cap.icon}</div>
                      <span className="cap-label">{cap.label}</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title tabular-nums">210 × 297 mm</h3>
                    <p className="bento-sub">500 sheets · 80 gsm ream</p>
                  </div>
                  <span className="spec-plain-label">A4 · 80 gsm</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Maram Ream Configurator & Authentic Specs */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview-col">
              <div className="order-preview" id="order-preview">
                {failedImages[`order-${orderView}`] ? (
                  <div className="img-fallback">
                    <span>Maram A4 · 80 gsm</span>
                  </div>
                ) : (
                  <img
                    src={MARAM_PHOTOS[orderView]}
                    alt={activeOrderMeta.alt}
                    className="order-pack-img"
                    id="order-pack-img"
                    style={{ transform: `scale(${activePackMeta.scale})` }}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(`order-${orderView}`)}
                  />
                )}
              </div>

              <div className="thumb-strip" role="tablist" aria-label="Product angles">
                {VIEW_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={orderView === opt.id}
                    className={`thumb-btn${orderView === opt.id ? ' is-active' : ''}`}
                    onClick={() => setOrderView(opt.id)}
                  >
                    <img
                      src={MARAM_PHOTOS[opt.id]}
                      alt={opt.label}
                      className="thumb-img"
                      referrerPolicy="no-referrer"
                    />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="order-panel">
              <span className="kicker-line">IPM · Ittihad Paper Mill</span>
              <h2 className="section-title">Maram A4 Copy Paper</h2>
              <div className="order-price-row">
                <span className="order-price" id="order-price">
                  ${activePackMeta.price}
                </span>
                <span className="order-price-note">
                  {activePackMeta.sheets} sheets · 80 gsm
                </span>
              </div>

              <div className="config-group">
                <span className="config-label">Select Pack Quantity</span>
                <div className="option-row" id="order-pack-row">
                  {PACK_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`choice-btn${pack === opt.id ? ' is-active' : ''}`}
                      onClick={() => selectPack(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Product Name</span>
                  <span className="spec-val">Maram Multipurpose Copy Paper</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Manufacturer</span>
                  <span className="spec-val">IPM — Ittihad Paper Mill</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Origin</span>
                  <span className="spec-val">Made in UAE · GCC&apos;s First Paper Mill</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Format &amp; Weight</span>
                  <span className="spec-val">A4 (210 × 297 mm) · 80 gsm · 500 sheets</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Compatibility</span>
                  <span className="spec-val">Copier, Laser, Inkjet · 2-Sided</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Barcode</span>
                  <span className="spec-val">7 01575 92432 5</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                Add to Bag — ${activePackMeta.price}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand-block">
            <span className="footer-brand">Maram · IPM (Ittihad Paper Mill)</span>
            <span>ICAD 2, Mussafah | P.O. Box: 92103 | Abu Dhabi, United Arab Emirates</span>
          </div>
          <div className="footer-links">
            <a href="mailto:info@ittihadpapermill.com" className="footer-link">
              info@ittihadpapermill.com
            </a>
            <span aria-hidden="true">·</span>
            <span>www.ittihadpapermill.com</span>
            <span aria-hidden="true">·</span>
            <span>Made in UAE</span>
          </div>
        </div>
      </footer>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Order Bag
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close bag"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {orderRef && (
            <div className="drawer-confirm" role="status">
              <strong>Order {orderRef} Confirmed</strong> — Preparing your Maram
              A4 80 gsm reams from IPM Abu Dhabi.
            </div>
          )}

          <div
            className="drawer-empty"
            id="drawer-empty"
            hidden={bag.length > 0 || Boolean(orderRef)}
          >
            <p>Your bag is empty.</p>
            <a
              href="#order"
              className="btn btn-primary btn-sm"
              id="drawer-empty-cta"
              onClick={() => setDrawerOpen(false)}
            >
              Select Maram A4
            </a>
          </div>

          <div className="drawer-items" id="drawer-items" hidden={bag.length === 0}>
            {bag.map((item, idx) => {
              const meta =
                PACK_OPTIONS.find((p) => p.id === item.pack) ?? PACK_OPTIONS[0];
              return (
                <div key={item.pack} className="bag-item">
                  <img
                    src={MARAM_PHOTOS.front}
                    alt="Maram Multipurpose Copy Paper A4"
                    className="bag-item-thumb"
                    referrerPolicy="no-referrer"
                  />
                  <div className="bag-item-info">
                    <div className="bag-item-name">
                      Maram A4 · 80 gsm
                    </div>
                    <div className="bag-item-meta">
                      {meta.shortLabel} · ${item.unitPrice}
                    </div>
                    <div className="bag-qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateBagQty(idx, -1)}
                      >
                        −
                      </button>
                      <span className="bag-qty">{item.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => updateBagQty(idx, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="drawer-footer" id="drawer-footer" hidden={bag.length === 0}>
          <div className="drawer-total-row">
            <span>Subtotal</span>
            <span className="drawer-total" id="drawer-total">
              ${totalPrice}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            disabled={checkedOut}
            onClick={handleCheckout}
          >
            {checkedOut ? 'Confirming Order…' : 'Place Order'}
          </button>
        </div>
      </aside>
    </>
  );
}
