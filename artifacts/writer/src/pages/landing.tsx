import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Sparkles, Wand2, Feather, Layout, BookOpen, PenTool } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────────────────────
   Particle canvas — gold ramp, additive on warm black
───────────────────────────────────────────────────────────── */
const HeroCanvas = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    if (!gl) return;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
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

    // Near-black warm → dark amber → bright gold (additive glow on dark)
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
      const c = t < 0.45
        ? cDeep.clone().lerp(cMid,  t / 0.45)
        : cMid.clone().lerp(cPale, (t - 0.45) / 0.55);
      colors[i3]     = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
      scales[i] = Math.random() * 0.55 + 0.1;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color",    new THREE.BufferAttribute(colors,    3));
    geometry.setAttribute("scale",    new THREE.BufferAttribute(scales,    1));

    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `
        attribute float scale;
        varying vec3 vColor;
        uniform float time;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = scale * 10.0 * (100.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * 0.55;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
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
      frame = requestAnimationFrame(animate);
      time += 0.004;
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
      window.removeEventListener("resize",    onResize);
      cancelAnimationFrame(frame);
      if (containerRef.current) containerRef.current.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ opacity: 0.55, mixBlendMode: "screen" }}
    />
  );
};

/* ─────────────────────────────────────────────────────────────
   Grammar-check mockup — dark editor (unchanged)
───────────────────────────────────────────────────────────── */
const GrammarCheckMockup = () => {
  const issues = [
    { type: "Spelling", typeColor: "#f87171", original: "recieve",    suggestion: "receive", context: `"…She would recieve the…"` },
    { type: "Grammar",  typeColor: "#fb923c", original: "was went",   suggestion: "went",    context: `"…The courier was went at…"` },
    { type: "Style",    typeColor: "#60a5fa", original: "very unique", suggestion: "unique",  context: `"…a very unique find among…"` },
  ];

  return (
    <div
      className="relative h-[520px] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
      style={{ background: "hsl(220 30% 10%)" }}
    >
      <div className="h-10 flex items-center gap-2 px-4 border-b border-white/10 shrink-0" style={{ background: "hsl(220 30% 8%)" }}>
        <span className="w-3 h-3 rounded-full bg-red-500/80" />
        <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
        <span className="w-3 h-3 rounded-full bg-green-500/80" />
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
            <button className="w-full text-[11px] font-semibold py-1.5 rounded-lg text-white" style={{ background: "linear-gradient(135deg, #d97706, #f59e0b)" }}>
              Check Document
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {issues.map((issue, i) => (
              <div key={i} className="rounded-xl p-2.5 border border-white/[0.07] cursor-pointer" style={{ background: "hsl(220 30% 12%)" }}>
                <span className="inline-block text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded mb-1.5 border" style={{ color: issue.typeColor, borderColor: issue.typeColor + "40", background: issue.typeColor + "18" }}>{issue.type}</span>
                <div className="text-[11px] text-white/40 line-through bg-white/5 px-1.5 py-1 rounded border border-dashed border-white/10 mb-1">{issue.original}</div>
                <div className="text-[11px] px-1.5 py-1 rounded border font-medium mb-1" style={{ background: "rgba(34,197,94,0.12)", borderColor: "rgba(34,197,94,0.25)", color: "#86efac" }}>{issue.suggestion}</div>
                <p className="text-[10px] text-white/28 leading-relaxed italic truncate mb-1.5">{issue.context}</p>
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
  const parallaxTextRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".hero-element", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.2 });

      if (parallaxTextRef.current) {
        gsap.fromTo(parallaxTextRef.current, { y: 24, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1.1, ease: "power3.out",
          scrollTrigger: { trigger: parallaxTextRef.current, start: "top 82%", toggleActions: "play none none none" },
        });
      }

      gsap.fromTo(".feature-card", { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power2.out",
        scrollTrigger: { trigger: ".feature-grid", start: "top 80%" },
      });

      gsap.utils.toArray(".fade-up").forEach((el: any) => {
        gsap.fromTo(el, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={mainRef}
      className="min-h-screen overflow-x-hidden selection:bg-amber-500/25 selection:text-white"
      style={{ background: "hsl(30 6% 8%)", color: "hsl(40 20% 92%)" }}
    >

      {/* ── 1. HERO ── */}
      <section
        className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 pb-16 px-6 sm:px-12 text-center overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 70% 45% at 50% -5%, rgba(217,119,6,0.18) 0%, transparent 65%),
            hsl(30 6% 8%)
          `,
        }}
      >
        <HeroCanvas />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          {/* Badge */}
          <div
            className="hero-element inline-flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-sm text-sm font-medium mb-4"
            style={{
              border: "1px solid rgba(251,191,36,0.25)",
              background: "rgba(120,53,15,0.35)",
              color: "rgba(253,230,138,0.82)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: "rgba(251,191,36,0.72)" }} />
            <span>Whimsical Writer 2.0 is live</span>
          </div>

          <h1
            className="hero-element text-5xl sm:text-7xl md:text-8xl font-serif font-bold tracking-tight leading-[1.1]"
            style={{ color: "#f5f0e8" }}
          >
            Write like you{" "}
            <br className="hidden sm:block" />
            <span
              className="italic font-light"
              style={{
                background: "linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #fbbf24 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              mean it.
            </span>
          </h1>

          <p
            className="hero-element max-w-2xl mx-auto text-xl sm:text-2xl font-light leading-relaxed"
            style={{ color: "rgba(240,230,210,0.65)" }}
          >
            Your AI writing companion — for drafts, stories, and worlds worth building.
            Never interrupts, always listens.
          </p>

          <div className="hero-element flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              className="inline-flex items-center justify-center rounded-full px-8 h-14 text-base font-semibold text-white transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              style={{
                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
                boxShadow: "0 4px 28px rgba(217,119,6,0.40)",
              }}
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-4 h-4" />
            </button>
            <button
              className="inline-flex items-center justify-center rounded-full px-8 h-14 text-base font-medium transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              style={{
                border: "1px solid rgba(251,191,36,0.30)",
                color: "rgba(253,230,138,0.82)",
                background: "rgba(120,53,15,0.20)",
              }}
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              Explore features
            </button>
          </div>
        </div>
      </section>

      {/* ── 2. STATEMENT ── */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: var(--tw-base-op, 0.30); transform: scale(1); }
          50%       { opacity: var(--tw-peak-op, 0.70); transform: scale(1.25); }
        }
      `}</style>
      <section
        className="py-14 sm:py-20 overflow-hidden border-t"
        style={{
          borderColor: "rgba(120,53,15,0.30)",
          background: `
            radial-gradient(ellipse 60% 80% at 50% 50%, rgba(120,53,15,0.22) 0%, transparent 70%),
            hsl(30 5% 10%)
          `,
        }}
      >
        <div className="max-w-4xl mx-auto text-center px-6">
          {/* Top ornament */}
          <div className="mb-8 text-lg tracking-[0.3em]" style={{ color: "rgba(251,191,36,0.28)" }}>
            ⸻ ✦ ⸻
          </div>

          {/* Glitter wrapper */}
          <div className="relative inline-block">
            {/* Glitter dots — absolutely positioned around the heading */}
            {[
              { top: "-22px",  left:  "4%",   size: 14, op: 0.38, peak: 0.72, delay: "0s",    char: "✦" },
              { top: "-14px",  left:  "27%",  size: 10, op: 0.25, peak: 0.55, delay: "0.7s",  char: "✦" },
              { top: "-20px",  right: "7%",   size: 16, op: 0.42, peak: 0.78, delay: "1.3s",  char: "✦" },
              { top: "18%",    left:  "-26px", size: 11, op: 0.30, peak: 0.60, delay: "0.4s", char: "✦" },
              { top: "15%",    right: "-22px", size: 13, op: 0.35, peak: 0.65, delay: "1.8s", char: "✦" },
              { top: "60%",    left:  "-20px", size:  9, op: 0.22, peak: 0.50, delay: "2.2s", char: "·" },
              { top: "55%",    right: "-24px", size: 12, op: 0.28, peak: 0.58, delay: "0.9s", char: "✦" },
              { bottom: "-18px", left: "14%", size: 10, op: 0.32, peak: 0.62, delay: "1.5s", char: "✦" },
              { bottom: "-22px", left: "51%", size: 15, op: 0.40, peak: 0.75, delay: "0.2s", char: "✦" },
              { bottom: "-16px", right: "11%", size: 9, op: 0.24, peak: 0.52, delay: "2.6s", char: "·" },
              { top: "38%",    left:  "8%",   size:  8, op: 0.20, peak: 0.45, delay: "3.1s", char: "·" },
              { top: "42%",    right: "6%",   size: 11, op: 0.26, peak: 0.54, delay: "1.1s", char: "✦" },
            ].map((g, i) => (
              <span
                key={i}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top:    g.top,
                  left:   (g as any).left,
                  right:  (g as any).right,
                  bottom: (g as any).bottom,
                  fontSize: `${g.size}px`,
                  color: "#fbbf24",
                  pointerEvents: "none",
                  userSelect: "none",
                  animation: `twinkle ${2.8 + i * 0.3}s ease-in-out infinite`,
                  animationDelay: g.delay,
                  ["--tw-base-op" as any]: g.op,
                  ["--tw-peak-op" as any]: g.peak,
                  opacity: g.op,
                }}
              >
                {g.char}
              </span>
            ))}

            <h2
              ref={parallaxTextRef}
              className="font-serif font-bold italic leading-tight"
              style={{
                fontSize: "clamp(2.4rem, 6vw, 6rem)",
                letterSpacing: "-0.01em",
                background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 40%, #d97706 70%, #fbbf24 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                textShadow: "0 0 80px rgba(251,191,36,0.18), 0 0 160px rgba(217,119,6,0.10)",
              }}
            >
              The blank page is no longer lonely.
            </h2>
          </div>

          {/* Bottom ornament */}
          <div className="mt-8 text-lg tracking-[0.3em]" style={{ color: "rgba(251,191,36,0.28)" }}>
            ⸻ ✦ ⸻
          </div>
        </div>
      </section>

      {/* ── 3. COMPANION SHOWCASE ── */}
      <section className="py-24 sm:py-32 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="fade-up space-y-6 order-2 md:order-1">
            <h3 className="text-3xl sm:text-5xl font-serif font-bold leading-tight" style={{ color: "#f5f0e8" }}>
              A partner,{" "}
              <br />
              <span
                className="italic font-light"
                style={{
                  background: "linear-gradient(135deg, #f59e0b, #d97706)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                not an autopilot.
              </span>
            </h3>
            <p className="text-lg leading-relaxed" style={{ color: "rgba(240,230,210,0.65)" }}>
              We believe AI shouldn't write your story for you. It should help you write yours
              better — a sounding board, a structural editor, and a world-building assistant,
              all embedded seamlessly into a distraction-free writing environment.
            </p>
            <ul className="space-y-4 pt-2">
              {[
                { text: "Maintains your unique voice and tone.",      color: "#f59e0b" },
                { text: "Remembers lore, characters, and settings.", color: "#d97706" },
                { text: "Suggests alternatives, never overwrites.",   color: "#b45309" },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3" style={{ color: "rgba(240,230,210,0.80)" }}>
                  <div
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: item.color, boxShadow: `0 0 6px ${item.color}88` }}
                  />
                  {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="fade-up order-1 md:order-2">
            <GrammarCheckMockup />
          </div>
        </div>
      </section>

      {/* ── 4. FEATURES GRID ── */}
      <section
        id="features"
        className="py-24 sm:py-32 border-y border-white/5"
        style={{ background: "linear-gradient(180deg, hsl(30 5% 10%) 0%, hsl(30 4% 9%) 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="text-center mb-16 fade-up">
            <h2 className="text-4xl sm:text-5xl font-serif font-bold mb-6" style={{ color: "#f5f0e8" }}>Designed for flow</h2>
            <p className="text-xl max-w-2xl mx-auto" style={{ color: "rgba(240,230,210,0.58)" }}>
              Everything you need to finish your draft, elegantly integrated.
            </p>
          </div>

          <div className="feature-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <PenTool  className="w-6 h-6" />, title: "Intelligent Drafting",     desc: "Hit a wall? Ask the AI to brainstorm the next paragraph based on your existing context.",           from: "#b45309", to: "#92400e" },
              { icon: <BookOpen className="w-6 h-6" />, title: "World Building Tracker",   desc: "Create interconnected wikis for your universe. Characters, lore, and locations, one click away.",  from: "#d97706", to: "#b45309" },
              { icon: <Layout   className="w-6 h-6" />, title: "Distraction-free Canvas", desc: "A minimal, beautiful editor that fades away when you type, letting your words take centre stage.", from: "#f59e0b", to: "#d97706" },
              { icon: <Feather  className="w-6 h-6" />, title: "Tone Shaping",             desc: "Highlight any sentence and ask to make it more descriptive, punchier, or softer.",                from: "#fbbf24", to: "#f59e0b" },
              { icon: <Wand2    className="w-6 h-6" />, title: "Plot Structuring",         desc: "Outline your narrative arcs and let the AI find plot holes before you write 50,000 words.",       from: "#d97706", to: "#92400e" },
              { icon: <Sparkles className="w-6 h-6" />, title: "Export & Share",           desc: "Generate clean PDFs, DOCX, or share web links to your drafts in a single click.",                 from: "#f59e0b", to: "#b45309" },
            ].map((f, i) => (
              <div
                key={i}
                className="feature-card group relative p-8 rounded-2xl border border-white/8 bg-white/[0.03] hover:border-amber-400/40 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 30% 20%, ${f.from}22, transparent 70%)` }}
                />
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `linear-gradient(135deg, ${f.from}, ${f.to})` }}
                >
                  {f.icon}
                </div>
                <h4 className="text-xl font-semibold mb-3" style={{ color: "rgba(245,240,232,0.92)" }}>{f.title}</h4>
                <p style={{ color: "rgba(240,230,210,0.55)" }} className="leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. EMOTION SECTION ── */}
      <section className="py-32 px-6 sm:px-12 max-w-4xl mx-auto text-center fade-up">
        <h2 className="text-4xl sm:text-6xl font-serif font-bold leading-tight mb-8" style={{ color: "#f5f0e8" }}>
          Words flow better when you aren't fighting{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            your tools.
          </span>
        </h2>
        <p className="text-xl max-w-2xl mx-auto" style={{ color: "rgba(240,230,210,0.58)" }}>
          Join novelists, screenwriters, and hobbyists who have found their creative rhythm.
        </p>
      </section>

      {/* ── 6. FINAL CTA ── */}
      <section className="relative py-32 px-6 sm:px-12 text-center overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[130px] -z-10 pointer-events-none"
          style={{ background: "rgba(217,119,6,0.22)" }}
        />
        <div className="max-w-3xl mx-auto fade-up space-y-8">
          <h2 className="text-5xl sm:text-7xl font-serif font-bold" style={{ color: "#f5f0e8" }}>
            Your next chapter awaits.
          </h2>
          <p style={{ color: "rgba(240,230,210,0.58)" }} className="text-xl">
            Stop staring at a blank screen. Start building your world.
          </p>
          <div className="pt-8">
            <button
              className="inline-flex items-center justify-center rounded-full px-10 h-16 text-lg font-semibold text-white transition-all hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              style={{
                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
                boxShadow: "0 8px 40px rgba(217,119,6,0.40)",
              }}
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <p className="mt-4 text-sm" style={{ color: "rgba(240,230,210,0.44)" }}>
              No credit card required. Free tier forever.
            </p>
          </div>
        </div>
      </section>

      {/* ── 7. FOOTER ── */}
      <footer
        className="py-12 px-6 sm:px-12 border-t border-white/5 text-sm"
        style={{ background: "hsl(30 5% 6%)", color: "rgba(240,230,210,0.44)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #d97706, #f59e0b)" }}
            >
              <Feather className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold" style={{ color: "rgba(245,240,232,0.85)" }}>Whimsical Writer</span>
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
  );
}
