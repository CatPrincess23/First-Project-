import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Sparkles, Wand2, Feather, Layout, BookOpen, PenTool } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────────────────────
   Tokens
───────────────────────────────────────────────────────────── */
const BG = [
  "radial-gradient(ellipse 55% 22% at 32% 3%, rgba(255,235,180,0.13) 0%, rgba(255,210,120,0.05) 55%, transparent 80%)",
  "radial-gradient(ellipse 35% 18% at 75% 97%, rgba(160,80,5,0.07) 0%, transparent 65%)",
  "#0a0807",
].join(", ");
const BG_FOOTER = "#060504";

const shinyGold: React.CSSProperties = {
  backgroundImage: "linear-gradient(135deg, #f59e0b 0%, #fde68a 45%, #f59e0b 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

/* ─────────────────────────────────────────────────────────────
   Nav
───────────────────────────────────────────────────────────── */
function Nav({ onStart }: { onStart: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav
      className="site-nav fixed top-0 inset-x-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? "rgba(10,8,7,0.88)" : "transparent",
        backdropFilter: scrolled ? "blur(20px) saturate(160%)" : "none",
        borderBottom: scrolled ? "1px solid rgba(251,191,36,0.1)" : "1px solid transparent",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #d97706, #fbbf24)" }}>
            <Feather className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-semibold text-sm" style={{ color: "rgba(245,240,232,0.92)" }}>Whimsical Writer</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          {["Features", "Pricing", "About", "Blog"].map(l => (
            <a
              key={l} href="#"
              className="text-sm transition-colors duration-200"
              style={{ color: "rgba(240,230,210,0.5)" }}
              onMouseEnter={e => ((e.target as HTMLElement).style.color = "rgba(253,230,138,0.88)")}
              onMouseLeave={e => ((e.target as HTMLElement).style.color = "rgba(240,230,210,0.5)")}
            >{l}</a>
          ))}
        </div>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-1.5 rounded-full px-5 h-9 text-sm font-semibold text-black transition-all hover:brightness-110 hover:-translate-y-px active:scale-95"
          style={{ background: "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)" }}
        >
          Start free <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
}

/* ─────────────────────────────────────────────────────────────
   Particle canvas — unchanged from original
───────────────────────────────────────────────────────────── */
const HeroCanvas = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!containerRef.current) return;
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    if (!gl) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const particleCount = 900;
    const geometry  = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors    = new Float32Array(particleCount * 3);
    const scales    = new Float32Array(particleCount);
    const cDeep = new THREE.Color(0x1c0800);
    const cMid  = new THREE.Color(0x92400e);
    const cPale = new THREE.Color(0xfbbf24);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 22 + Math.random() * 38;
      const theta  = Math.random() * Math.PI * 2;
      positions[i3]     = Math.cos(theta) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 55;
      positions[i3 + 2] = Math.sin(theta) * radius;
      const t = Math.random();
      const c = t < 0.45 ? cDeep.clone().lerp(cMid, t / 0.45) : cMid.clone().lerp(cPale, (t - 0.45) / 0.55);
      colors[i3] = c.r; colors[i3 + 1] = c.g; colors[i3 + 2] = c.b;
      scales[i] = Math.random() * 0.55 + 0.1;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color",    new THREE.BufferAttribute(colors,    3));
    geometry.setAttribute("scale",    new THREE.BufferAttribute(scales,    1));

    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `attribute float scale; varying vec3 vColor; uniform float time;
        void main() { vColor=color; vec4 mvPos=modelViewMatrix*vec4(position,1.0);
          gl_PointSize=scale*10.0*(100.0/-mvPos.z); gl_Position=projectionMatrix*mvPos; }`,
      fragmentShader: `varying vec3 vColor;
        void main() { float d=distance(gl_PointCoord,vec2(0.5)); if(d>0.5) discard;
          float a=smoothstep(0.5,0.1,d)*0.55; gl_FragColor=vec4(vColor,a); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexColors: true,
    });
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    let mouseX = 0, mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX - window.innerWidth  / 2) * 0.03;
      mouseY = (e.clientY - window.innerHeight / 2) * 0.03;
    };
    window.addEventListener("mousemove", onMouseMove);

    let frame = 0, time = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate); time += 0.004;
      material.uniforms.time.value = time;
      particles.rotation.y += 0.0003 + (mouseX * 0.04 - particles.rotation.y) * 0.012;
      particles.rotation.x +=          (mouseY * 0.04 - particles.rotation.x) * 0.012;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
      if (containerRef.current) containerRef.current.removeChild(renderer.domElement);
      geometry.dispose(); material.dispose(); renderer.dispose();
    };
  }, []);
  return <div ref={containerRef} className="absolute inset-0 pointer-events-none z-0 overflow-hidden" style={{ opacity: 0.5, mixBlendMode: "screen" }} />;
};

/* ─────────────────────────────────────────────────────────────
   Editor mockup — floats in hero
───────────────────────────────────────────────────────────── */
const EditorMockup = () => (
  <div className="relative" style={{ perspective: "1400px" }}>
    <div
      className="relative rounded-2xl overflow-hidden border border-white/[0.08]"
      style={{
        background: "hsl(225 28% 9%)",
        transform: "rotateY(-6deg) rotateX(3deg)",
        boxShadow: "0 60px 140px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.07)",
      }}
    >
      {/* Title bar */}
      <div className="h-10 flex items-center gap-2 px-4 border-b border-white/[0.07]" style={{ background: "hsl(225 28% 7%)" }}>
        <span className="w-3 h-3 rounded-full bg-red-500/70" />
        <span className="w-3 h-3 rounded-full bg-yellow-400/70" />
        <span className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-auto text-[11px] font-mono" style={{ color: "rgba(255,255,255,0.28)" }}>The Ember Coast.md</span>
      </div>

      {/* Body */}
      <div className="px-8 py-7 min-h-[320px]">
        <p className="font-serif text-xl font-bold mb-1" style={{ color: "rgba(245,240,232,0.96)" }}>The Ember Coast</p>
        <p className="text-[10px] uppercase tracking-[0.18em] font-medium mb-6" style={{ color: "rgba(251,191,36,0.65)" }}>Chapter One · The Arrival</p>
        <div className="font-serif text-[13.5px] leading-[1.9] space-y-0" style={{ color: "rgba(230,220,200,0.7)" }}>
          <p>She stepped off the ferry into air that tasted of salt and iron. The harbour was quieter than she'd expected — only a handful of fishermen, their nets spread like lacework across the dock.</p>
          <p className="mt-3">The lighthouse stood at the far end of the headland, its lantern dark even now at dusk. Someone had<span className="border-r-2 border-amber-400 ml-0.5" style={{ animation: "cursor-blink 1.1s step-end infinite" }} /></p>
        </div>
        {/* AI chip */}
        <div
          className="mt-5 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] border"
          style={{ background: "rgba(120,53,15,0.45)", borderColor: "rgba(251,191,36,0.18)", color: "rgba(253,230,138,0.78)", backdropFilter: "blur(8px)" }}
        >
          <Sparkles className="w-3 h-3" style={{ color: "#fbbf24" }} />
          <span>Continue with AI · Tab to accept</span>
        </div>
      </div>

      {/* Status bar */}
      <div className="h-8 flex items-center justify-between px-5 border-t border-white/[0.06] text-[10px] font-mono" style={{ background: "hsl(225 28% 7%)", color: "rgba(255,255,255,0.25)" }}>
        <span>312 words · Ch. 1 of 8</span>
        <span style={{ color: "rgba(251,191,36,0.45)" }}>● Saved</span>
      </div>
    </div>

    {/* Glow */}
    <div className="absolute inset-0 -z-10 blur-[70px] opacity-35 rounded-3xl" style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(217,119,6,0.4), transparent 70%)" }} />

    {/* Floating badge */}
    <div
      className="absolute -bottom-4 -left-4 rounded-2xl px-4 py-3 border text-xs font-semibold"
      style={{ background: "rgba(10,8,7,0.9)", borderColor: "rgba(251,191,36,0.2)", color: "rgba(253,230,138,0.85)", backdropFilter: "blur(16px)", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}
    >
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-400" style={{ boxShadow: "0 0 6px #4ade80" }} />
        Voice preserved · 0 overwrites
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   Marquee ticker
───────────────────────────────────────────────────────────── */
const Marquee = () => {
  const items = ["Novelists", "Screenwriters", "Poets", "Journalists", "World-builders", "Essayists", "Storytellers", "Diarists", "Game writers", "Memoirists"];
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden" style={{ borderTop: "1px solid rgba(251,191,36,0.09)", borderBottom: "1px solid rgba(251,191,36,0.09)", background: "rgba(120,53,15,0.05)" }}>
      <div className="flex whitespace-nowrap py-3.5" style={{ animation: "marquee 30s linear infinite" }}>
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-5 mx-5">
            <span className="text-[11px] uppercase tracking-[0.22em] font-medium" style={{ color: "rgba(253,230,138,0.48)" }}>{item}</span>
            <span style={{ color: "rgba(251,191,36,0.22)", fontSize: "14px" }}>·</span>
          </span>
        ))}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   Grammar-check mockup — dark editor (unchanged)
───────────────────────────────────────────────────────────── */
const GrammarCheckMockup = () => {
  const issues = [
    { type: "Spelling", typeColor: "#f87171", original: "recieve",    suggestion: "receive",  context: `"…She would recieve the…"` },
    { type: "Grammar",  typeColor: "#fb923c", original: "was went",   suggestion: "went",     context: `"…The courier was went at…"` },
    { type: "Style",    typeColor: "#60a5fa", original: "very unique", suggestion: "unique",  context: `"…a very unique find among…"` },
  ];
  return (
    <div className="relative h-[520px] rounded-3xl overflow-hidden shadow-2xl border border-white/10" style={{ background: "hsl(220 30% 10%)" }}>
      <div className="h-10 flex items-center gap-2 px-4 border-b border-white/10 shrink-0" style={{ background: "hsl(220 30% 8%)" }}>
        <span className="w-3 h-3 rounded-full bg-red-500/80" /><span className="w-3 h-3 rounded-full bg-yellow-400/80" /><span className="w-3 h-3 rounded-full bg-green-500/80" />
        <span className="ml-4 text-xs text-white/40 font-mono">The Ember Coast — Chapter 1.md</span>
      </div>
      <div className="flex h-[calc(100%-2.5rem)]">
        <div className="flex-1 p-5 overflow-hidden border-r border-white/10">
          <p className="text-white/90 font-serif text-base font-semibold mb-3">The Ember Coast</p>
          <div className="text-sm text-white/65 leading-7 font-light">
            <p>She would{" "}<span style={{ textDecoration: "underline wavy #ef4444", textUnderlineOffset: "4px", color: "rgba(255,255,255,0.88)" }}>recieve</span>{" "}the letter before nightfall.</p>
            <p>The courier{" "}<span style={{ textDecoration: "underline wavy #f97316", textUnderlineOffset: "4px", color: "rgba(255,255,255,0.88)" }}>was went</span>{" "}at dawn, lantern still lit.</p>
            <p>It was{" "}<span style={{ textDecoration: "underline wavy #3b82f6", textUnderlineOffset: "4px", color: "rgba(255,255,255,0.88)" }}>very unique</span>, even among the archives.</p>
            <p className="text-white/30 mt-1">The harbour master folded his hands and said nothing.</p>
          </div>
          <span className="inline-block w-0.5 h-[1em] bg-amber-400 animate-pulse ml-0.5 mt-2 align-middle" />
          <div className="mt-4 flex items-center gap-3 text-[10px] text-white/20"><span>312 words</span><span>·</span><span>Ch. 1 of 8</span></div>
        </div>
        <div className="w-52 flex flex-col shrink-0" style={{ background: "hsl(220 30% 9%)" }}>
          <div className="px-3 pt-3 pb-2 border-b border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Grammar &amp; Style</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-semibold">3 issues</span>
            </div>
            <button className="w-full text-[11px] font-semibold py-1.5 rounded-lg text-white" style={{ background: "linear-gradient(135deg, #d97706, #f59e0b)" }}>Check Document</button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {issues.map((issue, i) => (
              <div key={i} className="rounded-xl p-2.5 border border-white/[0.07]" style={{ background: "hsl(220 30% 12%)" }}>
                <span className="inline-block text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded mb-1.5 border" style={{ color: issue.typeColor, borderColor: issue.typeColor + "40", background: issue.typeColor + "18" }}>{issue.type}</span>
                <div className="text-[11px] text-white/40 line-through bg-white/5 px-1.5 py-1 rounded border border-dashed border-white/10 mb-1">{issue.original}</div>
                <div className="text-[11px] px-1.5 py-1 rounded border font-medium mb-1" style={{ background: "rgba(34,197,94,0.12)", borderColor: "rgba(34,197,94,0.25)", color: "#86efac" }}>{issue.suggestion}</div>
                <p className="text-[10px] text-white/30 leading-relaxed italic truncate mb-1.5">{issue.context}</p>
                <button className="w-full text-[10px] py-1 rounded-lg font-medium text-green-300 border border-green-500/25" style={{ background: "rgba(34,197,94,0.08)" }}>Apply fix</button>
              </div>
            ))}
          </div>
          <div className="p-2 border-t border-white/10">
            <button className="w-full text-[10px] py-1.5 rounded-lg font-medium text-white/50 border border-white/10">Apply all 3 corrections</button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   Landing page
───────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const [, setLocation] = useLocation();
  const mainRef         = useRef<HTMLElement>(null);
  const parallaxRef     = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".hero-element",{ y: 44, opacity: 0 },  { y: 0, opacity: 1, duration: 1.2, stagger: 0.14, ease: "power3.out", delay: 0.2 });

      if (parallaxRef.current) {
        gsap.to(parallaxRef.current, {
          y: -60, ease: "none",
          scrollTrigger: { trigger: parallaxRef.current, start: "top bottom", end: "bottom top", scrub: true },
        });
      }

      gsap.fromTo(".feature-card", { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: "power2.out",
        scrollTrigger: { trigger: ".feature-grid", start: "top 80%" },
      });

      gsap.utils.toArray(".fade-up").forEach((el: any) => {
        gsap.fromTo(el, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Global keyframes */}
      <style>{`
        @keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes float   { 0%,100% { transform: rotateY(-6deg) rotateX(3deg) translateY(0px); }
                             50%     { transform: rotateY(-6deg) rotateX(3deg) translateY(-10px); } }
        @keyframes cursor-blink { 0%,100% { opacity: 1 } 50% { opacity: 0 } }
      `}</style>

      <Nav onStart={() => setLocation("/sign-up")} />

      <main
        ref={mainRef}
        className="min-h-screen overflow-x-hidden selection:bg-amber-500/25 selection:text-white"
        style={{ background: BG, color: "hsl(40 20% 92%)" }}
      >

        {/* ── 1. HERO — LEFT-ALIGNED SPLIT ── */}
        <section className="relative min-h-[100dvh] flex items-center px-6 sm:px-16 pt-16 pb-12 overflow-hidden">
          {/* Amber glow left side */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 55% 55% at 8% 45%, rgba(217,119,6,0.15) 0%, transparent 60%)" }} />
          <HeroCanvas />

          <div className="relative z-10 max-w-7xl mx-auto w-full grid lg:grid-cols-[1fr_1fr] gap-12 xl:gap-20 items-center">

            {/* ── Left: copy ── */}
            <div className="space-y-7 max-w-xl">
              <div
                className="hero-element inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em]"
                style={{ border: "1px solid rgba(251,191,36,0.22)", background: "rgba(120,53,15,0.32)", color: "rgba(253,230,138,0.72)" }}
              >
                <Sparkles className="w-3 h-3" style={{ color: "rgba(251,191,36,0.65)" }} />
                AI Writing Companion · v2.0
              </div>

              <h1
                className="hero-element font-serif font-bold tracking-tight leading-[1.04]"
                style={{ fontSize: "clamp(3.2rem, 6.5vw, 6rem)", color: "#f5f0e8" }}
              >
                Where great<br />
                <span className="italic font-light" style={shinyGold}>writing begins.</span>
              </h1>

              <p
                className="hero-element text-lg sm:text-xl font-light leading-relaxed"
                style={{ color: "rgba(240,230,210,0.60)", maxWidth: "38ch" }}
              >
                An AI companion built for serious authors. It preserves your voice, remembers your world, and never writes your story for you.
              </p>

              <div className="hero-element flex flex-wrap items-center gap-4 pt-1">
                <button
                  className="inline-flex items-center gap-2 rounded-full px-8 text-base font-semibold text-black transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
                  style={{ height: "3.25rem", background: "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)", boxShadow: "0 4px 30px rgba(217,119,6,0.44)" }}
                  onClick={() => setLocation("/sign-up")}
                >
                  Start writing free <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  className="inline-flex items-center gap-2 rounded-full px-8 text-base font-medium transition-all hover:-translate-y-0.5"
                  style={{ height: "3.25rem", border: "1px solid rgba(251,191,36,0.24)", color: "rgba(253,230,138,0.78)", background: "rgba(120,53,15,0.18)" }}
                  onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
                >
                  See how it works
                </button>
              </div>

              {/* Social proof */}
              <div className="hero-element flex items-center gap-4 pt-2">
                <div className="flex -space-x-2.5">
                  {["#92400e","#b45309","#d97706","#f59e0b"].map((c, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-white text-[11px] font-bold"
                      style={{ background: c, borderColor: "#0a0807" }}
                    >
                      {["A","M","K","J"][i]}
                    </div>
                  ))}
                </div>
                <p className="text-sm" style={{ color: "rgba(240,230,210,0.48)" }}>
                  Loved by{" "}
                  <span style={{ color: "rgba(253,230,138,0.78)", fontWeight: 600 }}>12,400+</span>{" "}
                  writers worldwide
                </p>
              </div>
            </div>

            {/* ── Right: editor mockup ── */}
            <div
              className="hero-element hidden lg:block"
              style={{ animation: "float 7s ease-in-out infinite" }}
            >
              <EditorMockup />
            </div>
          </div>

          {/* Scroll line */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0" style={{ color: "rgba(240,230,210,0.22)" }}>
            <div className="w-px h-12 rounded-full" style={{ background: "linear-gradient(to bottom, transparent, rgba(251,191,36,0.38))", animation: "float 2.5s ease-in-out infinite" }} />
          </div>
        </section>

        {/* ── 2. MARQUEE ── */}
        <Marquee />

        {/* ── 3. STATEMENT — FULL WIDTH, LARGE ── */}
        <section
          className="py-32 sm:py-48 overflow-hidden relative"
          style={{ background: "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(120,53,15,0.11) 0%, transparent 65%)" }}
        >
          <div className="max-w-6xl mx-auto text-center px-6">
            <h2
              ref={parallaxRef}
              className="font-serif font-bold italic leading-[1.08]"
              style={{ fontSize: "clamp(2.8rem, 8vw, 8rem)", letterSpacing: "-0.02em", ...shinyGold }}
            >
              The blank page is<br />no longer lonely.
            </h2>
          </div>
        </section>

        {/* ── 4. COMPANION SHOWCASE — SPLIT ── */}
        <section className="py-24 sm:py-36 px-6 sm:px-16 max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 xl:gap-24 items-center">
            <div className="fade-up space-y-7 order-2 md:order-1">
              <p className="text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: "rgba(251,191,36,0.6)" }}>AI that serves your voice</p>
              <h3 className="text-3xl sm:text-[2.8rem] font-serif font-bold leading-tight" style={{ color: "#f5f0e8" }}>
                A partner,<br />
                <span className="italic font-light" style={shinyGold}>not an autopilot.</span>
              </h3>
              <p className="text-lg leading-relaxed" style={{ color: "rgba(240,230,210,0.60)", maxWidth: "40ch" }}>
                We believe AI shouldn't write your story for you. It should help you write yours better — a sounding board, structural editor, and world-building assistant, all in a distraction-free environment.
              </p>
              <ul className="space-y-4 pt-1">
                {[
                  { text: "Maintains your unique voice and tone.", color: "#fbbf24" },
                  { text: "Remembers lore, characters, and settings.", color: "#f59e0b" },
                  { text: "Suggests alternatives, never overwrites.", color: "#d97706" },
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3.5 text-base" style={{ color: "rgba(240,230,210,0.78)" }}>
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="fade-up order-1 md:order-2"><GrammarCheckMockup /></div>
          </div>
        </section>

        {/* ── 5. STATS ── */}
        <section className="py-4 fade-up">
          <div className="max-w-5xl mx-auto px-6">
            <div
              className="grid grid-cols-3 rounded-2xl overflow-hidden"
              style={{ border: "1px solid rgba(251,191,36,0.1)", background: "rgba(120,53,15,0.06)" }}
            >
              {[
                { num: "12,400+", label: "Writers worldwide" },
                { num: "1.4M",    label: "Words written daily" },
                { num: "4.8 ★",   label: "Average rating" },
              ].map((s, i) => (
                <div
                  key={i}
                  className="text-center py-10 px-4"
                  style={{ borderRight: i < 2 ? "1px solid rgba(251,191,36,0.1)" : "none" }}
                >
                  <div className="text-3xl sm:text-4xl font-serif font-bold mb-2" style={shinyGold}>{s.num}</div>
                  <div className="text-xs uppercase tracking-widest font-medium" style={{ color: "rgba(240,230,210,0.38)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 6. FEATURES GRID ── */}
        <section id="features" className="py-28 sm:py-36">
          <div className="max-w-7xl mx-auto px-6 sm:px-16">
            <div className="mb-14 fade-up">
              <p className="text-[11px] uppercase tracking-[0.22em] font-semibold mb-4" style={{ color: "rgba(251,191,36,0.6)" }}>Built for deep work</p>
              <h2 className="text-4xl sm:text-5xl font-serif font-bold" style={{ color: "#f5f0e8" }}>Designed for flow.</h2>
            </div>
            <div className="feature-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { icon: <PenTool  className="w-5 h-5" />, title: "Intelligent Drafting",      desc: "Hit a wall? The AI brainstorms your next paragraph based on your existing context — in your voice, not its own.",       from: "#b45309", to: "#92400e" },
                { icon: <BookOpen className="w-5 h-5" />, title: "World Building Tracker",    desc: "Build interconnected wikis for your universe. Characters, lore, and locations — one click away.",                       from: "#d97706", to: "#b45309" },
                { icon: <Layout   className="w-5 h-5" />, title: "Distraction-free Canvas",  desc: "A minimal editor that fades away when you type, letting your words take centre stage.",                                  from: "#f59e0b", to: "#d97706" },
                { icon: <Feather  className="w-5 h-5" />, title: "Tone Shaping",              desc: "Highlight any sentence and ask to make it more descriptive, punchier, or softer.",                                      from: "#fbbf24", to: "#f59e0b" },
                { icon: <Wand2    className="w-5 h-5" />, title: "Plot Structuring",          desc: "Outline your narrative arcs and let the AI find plot holes before you write 50,000 words.",                             from: "#d97706", to: "#92400e" },
                { icon: <Sparkles className="w-5 h-5" />, title: "Export &amp; Share",        desc: "Generate clean PDFs, DOCX, or share web links to your drafts in a single click.",                                      from: "#f59e0b", to: "#b45309" },
              ].map((f, i) => (
                <div
                  key={i}
                  className="feature-card group relative p-7 rounded-2xl cursor-default transition-all duration-300 hover:-translate-y-1"
                  style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = "rgba(251,191,36,0.28)";
                    el.style.background  = "rgba(120,53,15,0.1)";
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = "rgba(255,255,255,0.07)";
                    el.style.background  = "rgba(255,255,255,0.025)";
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white mb-5 transition-transform duration-300 group-hover:scale-110"
                    style={{ background: `linear-gradient(135deg, ${f.from}, ${f.to})` }}
                  >
                    {f.icon}
                  </div>
                  <h4 className="text-sm font-semibold mb-2.5" style={{ color: "rgba(245,240,232,0.92)" }}>{f.title}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: "rgba(240,230,210,0.48)" }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 7. TESTIMONIAL — EDITORIAL PULL-QUOTE ── */}
        <section className="py-24 sm:py-32 px-6 sm:px-16 fade-up">
          <div className="max-w-4xl mx-auto" style={{ borderLeft: "2px solid rgba(251,191,36,0.32)", paddingLeft: "2.5rem" }}>
            <div className="text-6xl font-serif leading-none mb-4" style={{ color: "rgba(251,191,36,0.25)", lineHeight: "0.8" }}>"</div>
            <p className="font-serif italic text-2xl sm:text-3xl leading-relaxed mb-7" style={{ color: "rgba(245,240,232,0.84)" }}>
              After three years of staring at blank documents, Whimsical Writer gave me back my confidence. It never tries to replace my voice — it amplifies it.
            </p>
            <div className="flex items-center gap-3.5">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                style={{ background: "linear-gradient(135deg, #d97706, #fbbf24)" }}
              >M</div>
              <div>
                <p className="text-sm font-semibold" style={{ color: "rgba(245,240,232,0.88)" }}>Morgan Silva</p>
                <p className="text-xs" style={{ color: "rgba(240,230,210,0.42)" }}>Debut novelist · The Ember Coast</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 8. EMOTION BAND ── */}
        <section className="py-24 sm:py-36 px-6 sm:px-16 max-w-5xl mx-auto text-center fade-up">
          <h2
            className="font-serif font-bold leading-tight mb-7"
            style={{ fontSize: "clamp(2.4rem, 5.5vw, 5rem)", color: "#f5f0e8" }}
          >
            Words flow better when you aren't{" "}
            fighting{" "}
            <span className="italic font-light" style={shinyGold}>your tools.</span>
          </h2>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: "rgba(240,230,210,0.52)" }}>
            Join novelists, screenwriters, and hobbyists who have found their creative rhythm.
          </p>
        </section>

        {/* ── 9. FINAL CTA ── */}
        <section className="relative py-36 px-6 sm:px-16 text-center overflow-hidden">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[140px] -z-10 pointer-events-none"
            style={{ background: "rgba(217,119,6,0.18)" }}
          />
          <div className="max-w-3xl mx-auto fade-up space-y-6">
            <h2
              className="font-serif font-bold"
              style={{ fontSize: "clamp(3rem, 7vw, 6.5rem)", color: "#f5f0e8", lineHeight: 1.04, letterSpacing: "-0.02em" }}
            >
              Your next<br />chapter awaits.
            </h2>
            <p style={{ color: "rgba(240,230,210,0.52)" }} className="text-xl">Stop staring at a blank screen. Start building your world.</p>
            <div className="pt-6">
              <button
                className="inline-flex items-center gap-2 rounded-full px-10 h-16 text-lg font-semibold text-black transition-all hover:-translate-y-1 hover:brightness-110 active:scale-95"
                style={{ background: "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)", boxShadow: "0 10px 50px rgba(217,119,6,0.5)" }}
                onClick={() => setLocation("/sign-up")}
              >
                Start writing free <ArrowRight className="w-5 h-5" />
              </button>
              <p className="mt-4 text-sm" style={{ color: "rgba(240,230,210,0.36)" }}>No credit card required. Free tier forever.</p>
            </div>
          </div>
        </section>

        {/* ── 10. FOOTER ── */}
        <footer className="py-12 px-6 sm:px-16 text-sm" style={{ background: BG_FOOTER, color: "rgba(240,230,210,0.4)" }}>
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #d97706, #fbbf24)" }}>
                <Feather className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-semibold" style={{ color: "rgba(245,240,232,0.82)" }}>Whimsical Writer</span>
            </div>
            <div className="flex gap-6">
              {["Twitter", "Discord", "Privacy", "Terms"].map(l => (
                <a key={l} href="#" className="transition-colors hover:text-amber-300">{l}</a>
              ))}
            </div>
            <div>&copy; {new Date().getFullYear()} Whimsical Writer. All rights reserved.</div>
          </div>
        </footer>
      </main>
    </>
  );
}
