import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Bot,
  CalendarClock,
  FlaskConical,
  Home,
  Leaf,
  Wind,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAirQualityScene } from '../hooks/useAirQualityScene';
import { CityScene } from '../components/three/CityScene';
import { Button, Card } from '../components/ui/primitives';
import { mapAqiToVisuals } from '../utils/aqiVisualMapping';

gsap.registerPlugin(ScrollTrigger);

interface ScrollCameraState {
  progress: number;
  mouseX: number;
  mouseY: number;
}

function ScrollDrivenCamera({ stateRef }: { stateRef: React.MutableRefObject<ScrollCameraState> }) {
  const { camera } = useThree();

  useFrame(() => {
    const { progress, mouseX, mouseY } = stateRef.current;

    // Interpolate camera path across 5 storytelling stages
    let targetX = 14;
    let targetY = 9.5;
    let targetZ = 14;

    if (progress < 0.25) {
      // Hero -> Section 1 (wide smog view)
      const t = progress / 0.25;
      targetX = 14 - t * 2;
      targetY = 9.5 - t * 1.5;
      targetZ = 14 - t * 2;
    } else if (progress < 0.5) {
      // Section 1 -> Section 2 (closer urban core)
      const t = (progress - 0.25) / 0.25;
      targetX = 12 - t * 4;
      targetY = 8 - t * 2.5;
      targetZ = 12 - t * 4;
    } else if (progress < 0.75) {
      // Section 2 -> Section 3 (residential neighborhood)
      const t = (progress - 0.5) / 0.25;
      targetX = 8 - t * 11;
      targetY = 5.5 - t * 1.0;
      targetZ = 8 + t * 2.5;
    } else {
      // Section 3 -> Section 4 & 5 (clean overview pull-back)
      const t = (progress - 0.75) / 0.25;
      targetX = -3 + t * 13;
      targetY = 4.5 + t * 5.5;
      targetZ = 10.5 + t * 2.5;
    }

    camera.position.x += (targetX + mouseX * 0.8 - camera.position.x) * 0.06;
    camera.position.y += (targetY + mouseY * 0.4 - camera.position.y) * 0.06;
    camera.position.z += (targetZ - camera.position.z) * 0.06;
    camera.lookAt(0, 1.2, 0);
  });

  return null;
}

export function LandingPage() {
  const { setPage, report, setDemoMode, demoMode } = useApp();
  const { perf, webglSupported, prefersReducedMotion, lowGraphicsMode } = useAirQualityScene();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef<ScrollCameraState>({ progress: 0, mouseX: 0, mouseY: 0 });

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    scrollStateRef.current.mouseX = nx;
    scrollStateRef.current.mouseY = -ny;
  };

  const heroVisuals = mapAqiToVisuals(
    report?.current.usAqi ?? 165,
    report?.classification.categoryKey,
    lowGraphicsMode
  );

  const show3D = webglSupported && !lowGraphicsMode;

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen bg-[#111915] text-[#F8FAF9]"
    >
      {/* Top Floating Navbar */}
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/10 bg-[#0F1813]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#166534] text-white">
              <Wind className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight">VAYURA AI</span>
              <span className="ml-2 hidden text-xs text-emerald-200/70 sm:inline">
                Breathe Better. Live Smarter.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              onClick={() => {
                setDemoMode(!demoMode);
                setPage('overview');
              }}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Winter Smog Demo
            </Button>
            <Button size="sm" onClick={() => setPage('overview')}>
              Open Dashboard
            </Button>
          </div>
        </div>
      </header>

      {/* Sticky 3D City Background */}
      <div className="fixed inset-0 z-0">
        {show3D ? (
          <Canvas
            dpr={perf.dpr}
            shadows={perf.shadows}
            camera={{ position: [14, 9.5, 14], fov: 42 }}
            gl={{ antialias: !perf.isMobile, powerPreference: 'high-performance' }}
          >
            <CityScene
              visuals={heroVisuals}
              paused={prefersReducedMotion}
              shadows={perf.shadows}
            />
            <ScrollDrivenCamera stateRef={scrollStateRef} />
          </Canvas>
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#17251D] via-[#111C16] to-[#0B120E]" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/70" />
      </div>

      {/* Scroll-Driven Storytelling Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 pt-20 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
              <Leaf className="h-3.5 w-3.5" />
              Urban Air Quality & Sustainable Living Platform
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:leading-[1.08]">
              See the Air. Change Your Tomorrow.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-emerald-50/85 sm:text-lg">
              AI-powered intelligence for cleaner routines, healthier homes, and more
              sustainable communities.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => setPage('overview')}>
                Explore My Air Quality
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-black/35 text-white hover:bg-black/55"
                onClick={() => setPage('assistant')}
              >
                <Bot className="h-4 w-4" />
                Meet VAYURA AI
              </Button>
            </div>
          </motion.div>
        </section>

        {/* Section 1 — The Invisible Problem */}
        <section className="mx-auto flex min-h-[85vh] max-w-7xl items-center px-4 sm:px-6">
          <Card className="max-w-xl border-white/15 bg-black/65 text-white backdrop-blur-md">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              01 — The Invisible Problem
            </span>
            <h2 className="mt-2 text-3xl font-bold">The air around us is changing.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              During winter temperature inversions and peak urban traffic, fine particulate
              matter (PM2.5 and PM10) lingers close to street level—affecting morning walks,
              school commutes, and indoor air inside homes.
            </p>
          </Card>
        </section>

        {/* Section 2 — Understand Your Environment */}
        <section className="mx-auto flex min-h-[85vh] max-w-7xl items-center justify-end px-4 sm:px-6">
          <Card className="max-w-xl border-white/15 bg-black/65 text-white backdrop-blur-md">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              02 — Understand Your Environment
            </span>
            <h2 className="mt-2 text-3xl font-bold">From raw AQI to clear context.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              VAYURA AI combines live Open-Meteo air quality and weather data with transparent
              US EPA AQI thresholds so families know what today’s numbers actually mean.
            </p>
            {report && (
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/15 bg-white/10 p-3 text-center text-xs">
                <div>
                  <div className="opacity-70">{report.location.name}</div>
                  <div className="mt-0.5 font-bold">US AQI {report.current.usAqi}</div>
                </div>
                <div>
                  <div className="opacity-70">PM2.5</div>
                  <div className="mt-0.5 font-bold">{report.current.pm25} µg/m³</div>
                </div>
                <div>
                  <div className="opacity-70">PM10</div>
                  <div className="mt-0.5 font-bold">{report.current.pm10} µg/m³</div>
                </div>
              </div>
            )}
          </Card>
        </section>

        {/* Section 3 — Smarter Daily Decisions */}
        <section className="mx-auto flex min-h-[85vh] max-w-7xl items-center px-4 sm:px-6">
          <Card className="max-w-xl border-white/15 bg-black/65 text-white backdrop-blur-md">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              03 — Smarter Daily Decisions
            </span>
            <h2 className="mt-2 text-3xl font-bold">Personalized routines for your family.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Plan exercise around relatively lower-pollution forecast windows, protect
              children and elderly parents, and explore our interactive 3D indoor house guide.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => setPage('planner')}>
                <CalendarClock className="h-3.5 w-3.5" />
                Smart Day Planner
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                onClick={() => setPage('indoor')}
              >
                <Home className="h-3.5 w-3.5" />
                3D Indoor Explorer
              </Button>
            </div>
          </Card>
        </section>

        {/* Section 4 — Small Choices, Meaningful Impact */}
        <section className="mx-auto flex min-h-[85vh] max-w-7xl items-center justify-end px-4 sm:px-6">
          <Card className="max-w-xl border-white/15 bg-black/65 text-white backdrop-blur-md">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              04 — Small Choices, Meaningful Impact
            </span>
            <h2 className="mt-2 text-3xl font-bold">Compare sustainable lifestyle swaps.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Explore how shifting from solo car commutes to metro, bus, or carpooling reduces
              estimated per-person CO₂e, PM2.5, and NOx emissions.
            </p>
            <p className="mt-2 text-[11px] italic text-emerald-200/75">
              Conceptual visualization: personal emission savings are illustrative estimates and
              do not imply a direct, measurable change in city-wide AQI.
            </p>
          </Card>
        </section>

        {/* Section 5 — Take Action */}
        <section className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center px-4 text-center sm:px-6">
          <Card className="max-w-2xl border-white/20 bg-black/75 p-8 text-white backdrop-blur-md">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Your next decision matters.
            </h2>
            <p className="mt-3 text-sm text-white/80 sm:text-base">
              Launch the VAYURA AI dashboard to inspect live air quality, talk to our
              multilingual assistant, and build your family’s clean-air routine.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => setPage('overview')}>
                Open VAYURA AI Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                onClick={() => setPage('simulator')}
              >
                Try 3D Impact Simulator
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
