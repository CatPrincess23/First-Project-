import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Sparkles, Wand2, Feather, Layout, BookOpen, PenTool } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────────────────────
   Particle canvas — monochromatic deep violet only, slow + sparse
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

    // Monochromatic deep violet → soft lavender (lighter pale end for visibility)
    const cDeep = new THREE.Color(0x2e1065);
    const cMid  = new THREE.Color(0x5b21b6);
    const cPale = new THREE.Color(0xc4b5fd);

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
      style={{ opacity: 0.60, mixBlendMode: "screen" }}
    />
  );
};

/* ─────────────────────────────────────────────────────────────
   Grammar-check mockup — mirrors the real editor sidebar
───────────────────────────────────────────────────────────── */
const GrammarCheckMockup = () => {
  const issues = [
    {
      type: "Spelling",
      typeColor: "#f87171",
      underlineColor: "#ef4444",
      original: "recieve",
      suggestion: "receive",
      context: `"…She would recieve the…"`,
    },
    {
      type: "Grammar",
      typeColor: "#fb923c",
      underlineColor: "#f97316",
      original: "was went",
      suggestion: "went",
      context: `"…The courier was went at…"`,
    },
    {
      type: "Style",
      typeColor: "#60a5fa",
      underlineColor: "#3b82f6",
      original: "very unique",
      suggestion: "unique",
      context: `"…a very unique find among…"`,
    },
  ];

  return (
    <div
      className="relative h-[520px] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
      style={{ background: "hsl(220 30% 10%)" }}
    >
      {/* Title bar */}
      <div
        className="h-10 flex items-center gap-2 px-4 border-b border-white/10 shrink-0"
        style={{ background: "hsl(220 30% 8%)" }}
      >
        <span className="w-3 h-3 rounded-full bg-red-500/80" />
        <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
        <span className="w-3 h-3 rounded-full bg-green-500/80" />
        <span className="ml-4 text-xs text-white/40 font-mono">The Ember Coast — Chapter 1.md</span>
      </div>

      {/* Editor + grammar sidebar */}
      <div className="flex h-[calc(100%-2.5rem)]">

        {/* Writing area */}
        <div className="flex-1 p-5 overflow-hidden border-r border-white/10">
          <p className="text-white/90 font-serif text-base font-semibold mb-3">The Ember Coast</p>
          <div className="text-sm text-white/65 leading-7 font-light">
            <p>
              She would{" "}
              <span style={{ textDecoration: "underline wavy #ef4444", textUnderlineOffset: "4px", color: "rgba(255,255,255,0.88)" }}>
                recieve
              </span>{" "}
              the letter before nightfall.
            </p>
            <p>
              The courier{" "}
              <span style={{ textDecoration: "underline wavy #f97316", textUnderlineOffset: "4px", color: "rgba(255,255,255,0.88)" }}>
                was went
              </span>{" "}
              at dawn, lantern still lit.
            </p>
            <p>
              It was{" "}
              <span style={{ textDecoration: "underline wavy #3b82f6", textUnderlineOffset: "4px", color: "rgba(255,255,255,0.88)" }}>
                very unique
              </span>
              , even among the archives.
            </p>
            <p className="text-white/30 mt-1">
              The harbour master folded his hands and said nothing.
            </p>
          </div>
          <span className="inline-block w-0.5 h-[1em] bg-violet-400 animate-pulse ml-0.5 mt-2 align-middle" />
          <div className="mt-4 flex items-center gap-3 text-[10px] text-white/20">
            <span>312 words</span><span>·</span><span>Ch. 1 of 8</span>
          </div>
        </div>

        {/* Grammar sidebar */}
        <div className="w-52 flex flex-col shrink-0" style={{ background: "hsl(220 30% 9%)" }}>
          {/* Header */}
          <div className="px-3 pt-3 pb-2 border-b border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Grammar &amp; Style</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-semibold">3 issues</span>
            </div>
            <button
              className="w-full text-[11px] font-semibold py-1.5 rounded-lg text-white"
              style={{ background: "linear-gradient(135deg, #5b21b6, #7c3aed)" }}
            >
              Check Document
            </button>
          </div>

          {/* Issue cards */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {issues.map((issue, i) => (
              <div
                key={i}
                className="rounded-xl p-2.5 border border-white/[0.07] cursor-pointer"
                style={{ background: "hsl(220 30% 12%)" }}
              >
                {/* Badge — matches real editor colours */}
                <span
                  className="inline-block text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded mb-1.5 border"
                  style={{
                    color: issue.typeColor,
                    borderColor: issue.typeColor + "40",
                    background:  issue.typeColor + "18",
                  }}
                >
                  {issue.type}
                </span>

                {/* Strikethrough original */}
                <div
                  className="text-[11px] text-white/40 line-through bg-white/5 px-1.5 py-1 rounded border border-dashed border-white/10 mb-1"
                >
                  {issue.original}
                </div>

                {/* Green suggestion box */}
                <div
                  className="text-[11px] px-1.5 py-1 rounded border font-medium mb-1"
                  style={{
                    background:   "rgba(34,197,94,0.12)",
                    borderColor:  "rgba(34,197,94,0.25)",
                    color:        "#86efac",
                  }}
                >
                  {issue.suggestion}
                </div>

                {/* Context snippet */}
                <p className="text-[10px] text-white/28 leading-relaxed italic truncate mb-1.5">{issue.context}</p>

                {/* Apply button */}
                <button
                  className="w-full text-[10px] py-1 rounded-lg font-medium text-green-300 border border-green-500/25"
                  style={{ background: "rgba(34,197,94,0.08)" }}
                >
                  Apply fix
                </button>
              </div>
            ))}
          </div>

          {/* Apply all */}
          <div className="p-2 border-t border-white/10">
            <button className="w-full text-[10px] py-1.5 rounded-lg font-medium text-white/50 border border-white/10">
              Apply all 3 corrections
            </button>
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
      gsap.fromTo(
        ".hero-element",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.2 }
      );

      if (parallaxTextRef.current) {
        gsap.fromTo(
          parallaxTextRef.current,
          { x: "4vw" },
          {
            x: "-4vw",
            ease: "none",
            scrollTrigger: {
              trigger: parallaxTextRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      gsap.fromTo(
        ".feature-card",
        { y: 50, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power2.out",
          scrollTrigger: { trigger: ".feature-grid", start: "top 80%" },
        }
      );

      gsap.utils.toArray(".fade-up").forEach((el: any) => {
        gsap.fromTo(el, { y: 30, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={mainRef}
      className="min-h-screen overflow-x-hidden selection:bg-violet-500/20 selection:text-white"
      style={{ background: "hsl(240 20% 7%)", color: "hsl(210 20% 96%)" }}
    >

      {/* ── 1. HERO ── */}
      <section
        className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 pb-16 px-6 sm:px-12 text-center overflow-hidden"
        style={{
          /* Single restrained violet bloom — no rainbow corners */
          background: `
            radial-gradient(ellipse 80% 55% at 50% -5%, rgba(109,40,217,0.62) 0%, transparent 70%),
            radial-gradient(ellipse 40% 30% at 85% 80%, rgba(124,58,237,0.08) 0%, transparent 60%),
            hsl(240 20% 7%)
          `,
        }}
      >
        <HeroCanvas />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="hero-element inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-600/25 bg-violet-900/25 backdrop-blur-sm text-sm text-violet-300/75 font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5 text-violet-400/65" />
            <span>Whimsical Writer 2.0 is live</span>
          </div>

          <h1 className="hero-element text-5xl sm:text-7xl md:text-8xl font-serif font-bold tracking-tight leading-[1.1] text-white">
            Write like you{" "}
            <br className="hidden sm:block" />
            {/* Soft lavender-to-silver — literary, not candy */}
            <span
              className="italic font-light"
              style={{
                background: "linear-gradient(135deg, #c4b5fd 0%, #a78bfa 50%, #ddd6fe 100%)",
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
            style={{ color: "rgba(200,195,220,0.68)" }}
          >
            Your AI writing companion — for drafts, stories, and worlds worth building.
            Never interrupts, always listens.
          </p>

          <div className="hero-element flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {/* Deep confident violet — authoritative, not playful */}
            <button
              className="inline-flex items-center justify-center rounded-full px-8 h-14 text-base font-semibold text-white transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              style={{
                background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)",
                boxShadow: "0 4px 28px rgba(109,40,217,0.50)",
              }}
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-4 h-4" />
            </button>
            <button
              className="inline-flex items-center justify-center rounded-full px-8 h-14 text-base font-medium transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              style={{
                border: "1px solid rgba(139,92,246,0.30)",
                color: "rgba(196,181,253,0.80)",
                background: "rgba(91,33,182,0.07)",
              }}
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              Explore features
            </button>
          </div>
        </div>
      </section>

      {/* ── 2. PARALLAX TEXT ── */}
      <section
        className="py-24 sm:py-32 overflow-hidden border-t border-white/5"
        style={{ background: "linear-gradient(135deg, hsl(260 30% 7%) 0%, hsl(240 25% 8%) 100%)" }}
      >
        <div className="px-8 sm:px-16 w-full">
          <h2
            ref={parallaxTextRef}
            className="font-serif font-bold tracking-tight leading-tight"
            style={{
              fontSize: "clamp(2rem, 5.5vw, 5rem)",
              background: "linear-gradient(90deg, #a78bfa 0%, #8b5cf6 60%, #c4b5fd 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            The blank page is no longer lonely.
          </h2>
        </div>
      </section>

      {/* ── 3. COMPANION SHOWCASE ── */}
      <section className="py-24 sm:py-32 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="fade-up space-y-6 order-2 md:order-1">
            <h3 className="text-3xl sm:text-5xl font-serif font-bold leading-tight">
              A partner,{" "}
              <br />
              <span
                className="italic font-light"
                style={{
                  background: "linear-gradient(135deg, #c4b5fd, #8b5cf6)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                not an autopilot.
              </span>
            </h3>
            <p className="text-lg leading-relaxed" style={{ color: "rgba(200,195,220,0.65)" }}>
              We believe AI shouldn't write your story for you. It should help you write yours
              better — a sounding board, a structural editor, and a world-building assistant,
              all embedded seamlessly into a distraction-free writing environment.
            </p>
            <ul className="space-y-4 pt-2">
              {[
                { text: "Maintains your unique voice and tone.",      color: "#8b5cf6" },
                { text: "Remembers lore, characters, and settings.", color: "#7c3aed" },
                { text: "Suggests alternatives, never overwrites.",   color: "#6d28d9" },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3" style={{ color: "rgba(220,215,235,0.80)" }}>
                  <div
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: item.color, boxShadow: `0 0 6px ${item.color}` }}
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
        style={{ background: "linear-gradient(180deg, hsl(260 28% 7%) 0%, hsl(240 22% 8%) 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="text-center mb-16 fade-up">
            <h2 className="text-4xl sm:text-5xl font-serif font-bold mb-6">Designed for flow</h2>
            <p className="text-xl max-w-2xl mx-auto" style={{ color: "rgba(200,195,220,0.58)" }}>
              Everything you need to finish your draft, elegantly integrated.
            </p>
          </div>

          <div className="feature-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <PenTool  className="w-6 h-6" />, title: "Intelligent Drafting",      desc: "Hit a wall? Ask the AI to brainstorm the next paragraph based on your existing context.",                              from: "#5b21b6", to: "#4c1d95" },
              { icon: <BookOpen className="w-6 h-6" />, title: "World Building Tracker",    desc: "Create interconnected wikis for your universe. Characters, lore, and locations, one click away.",                     from: "#6d28d9", to: "#5b21b6" },
              { icon: <Layout   className="w-6 h-6" />, title: "Distraction-free Canvas",  desc: "A minimal, beautiful editor that fades away when you type, letting your words take centre stage.",                    from: "#7c3aed", to: "#6d28d9" },
              { icon: <Feather  className="w-6 h-6" />, title: "Tone Shaping",              desc: "Highlight any sentence and ask to make it more descriptive, punchier, or softer.",                                   from: "#8b5cf6", to: "#7c3aed" },
              { icon: <Wand2    className="w-6 h-6" />, title: "Plot Structuring",          desc: "Outline your narrative arcs and let the AI find plot holes before you write 50,000 words.",                          from: "#6d28d9", to: "#4c1d95" },
              { icon: <Sparkles className="w-6 h-6" />, title: "Export & Share",            desc: "Generate clean PDFs, DOCX, or share web links to your drafts in a single click.",                                    from: "#7c3aed", to: "#5b21b6" },
            ].map((f, i) => (
              <div
                key={i}
                className="feature-card group relative p-8 rounded-2xl border border-white/8 bg-white/[0.03] hover:border-violet-500/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 30% 20%, ${f.from}20, transparent 70%)` }}
                />
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white/90 mb-6 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `linear-gradient(135deg, ${f.from}, ${f.to})` }}
                >
                  {f.icon}
                </div>
                <h4 className="text-xl font-semibold mb-3 text-white/90">{f.title}</h4>
                <p style={{ color: "rgba(200,195,220,0.55)" }} className="leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. EMOTION SECTION ── */}
      <section className="py-32 px-6 sm:px-12 max-w-4xl mx-auto text-center fade-up">
        <h2 className="text-4xl sm:text-6xl font-serif font-bold leading-tight mb-8">
          Words flow better when you aren't fighting{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #c4b5fd, #8b5cf6)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            your tools.
          </span>
        </h2>
        <p className="text-xl max-w-2xl mx-auto" style={{ color: "rgba(200,195,220,0.60)" }}>
          Join novelists, screenwriters, and hobbyists who have found their creative rhythm.
        </p>
      </section>

      {/* ── 6. FINAL CTA ── */}
      <section className="relative py-32 px-6 sm:px-12 text-center overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[130px] -z-10 pointer-events-none"
          style={{ background: "rgba(91,33,182,0.15)" }}
        />
        <div className="max-w-3xl mx-auto fade-up space-y-8">
          <h2 className="text-5xl sm:text-7xl font-serif font-bold">Your next chapter awaits.</h2>
          <p style={{ color: "rgba(200,195,220,0.58)" }} className="text-xl">
            Stop staring at a blank screen. Start building your world.
          </p>
          <div className="pt-8">
            <button
              className="inline-flex items-center justify-center rounded-full px-10 h-16 text-lg font-semibold text-white transition-all hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              style={{
                background: "linear-gradient(135deg, #5b21b6 0%, #6d28d9 100%)",
                boxShadow: "0 8px 40px rgba(91,33,182,0.38)",
              }}
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-5 h-5" />
            </button>
            <p className="mt-4 text-sm" style={{ color: "rgba(200,195,220,0.42)" }}>
              No credit card required. Free tier forever.
            </p>
          </div>
        </div>
      </section>

      {/* ── 7. FOOTER ── */}
      <footer
        className="py-12 px-6 sm:px-12 border-t border-white/5 text-sm"
        style={{ background: "hsl(240 25% 5%)", color: "rgba(200,195,220,0.42)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #5b21b6, #7c3aed)" }}
            >
              <Feather className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-white/75">Whimsical Writer</span>
          </div>
          <div className="flex gap-6">
            {["Twitter", "Discord", "Privacy", "Terms"].map(l => (
              <a key={l} href="#" className="hover:text-white/60 transition-colors">{l}</a>
            ))}
          </div>
          <div>&copy; {new Date().getFullYear()} Whimsical Writer. All rights reserved.</div>
        </div>
      </footer>
    </main>
  );
}
