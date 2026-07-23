import { useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Wand2, Feather, Layout, BookOpen, PenTool } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const particleCount = 2500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    // More vibrant, varied palette
    const palette = [
      new THREE.Color(0xa855f7), // vivid purple
      new THREE.Color(0xf472b6), // hot pink
      new THREE.Color(0x38bdf8), // sky blue
      new THREE.Color(0xfbbf24), // amber
      new THREE.Color(0x34d399), // emerald
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 15 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      positions[i3]     = Math.cos(theta) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 70;
      positions[i3 + 2] = Math.sin(theta) * radius;

      const base = palette[Math.floor(Math.random() * palette.length)];
      const mixed = base.clone().lerp(palette[Math.floor(Math.random() * palette.length)], Math.random() * 0.4);
      colors[i3]     = mixed.r;
      colors[i3 + 1] = mixed.g;
      colors[i3 + 2] = mixed.b;
      scales[i] = Math.random();
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color",    new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("scale",    new THREE.BufferAttribute(scales, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `
        attribute float scale;
        varying vec3 vColor;
        uniform float time;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = scale * 12.0 * (100.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * 0.75;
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
      mouseX = (e.clientX - window.innerWidth / 2) * 0.05;
      mouseY = (e.clientY - window.innerHeight / 2) * 0.05;
    };
    window.addEventListener("mousemove", onMouseMove);

    let frame = 0, time = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      time += 0.008;
      material.uniforms.time.value = time;
      particles.rotation.y += 0.0008 + (mouseX * 0.05 - particles.rotation.y) * 0.02;
      particles.rotation.x += (mouseY * 0.05 - particles.rotation.x) * 0.02;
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
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 pointer-events-none z-0 overflow-hidden" style={{ opacity: 0.55, mixBlendMode: "screen" }} />;
};

/** Realistic editor mockup shown beside the companion section */
const EditorMockup = () => (
  <div className="relative h-[520px] rounded-3xl overflow-hidden shadow-2xl border border-white/10 group" style={{ background: "hsl(220 30% 10%)" }}>
    {/* Title bar */}
    <div className="h-10 flex items-center gap-2 px-4 border-b border-white/10" style={{ background: "hsl(220 30% 8%)" }}>
      <span className="w-3 h-3 rounded-full bg-red-500/80" />
      <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
      <span className="w-3 h-3 rounded-full bg-green-500/80" />
      <span className="ml-4 text-xs text-white/40 font-mono">Chapter 3 — The Glass Ocean.md</span>
    </div>

    {/* Two-column layout: sidebar + editor */}
    <div className="flex h-[calc(100%-2.5rem)]">
      {/* Sidebar */}
      <div className="w-44 border-r border-white/10 p-3 flex flex-col gap-1 shrink-0" style={{ background: "hsl(220 30% 9%)" }}>
        <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2 px-1">Chapters</p>
        {["Prologue","Chapter 1","Chapter 2","Chapter 3","Chapter 4"].map((c, i) => (
          <div key={i} className={`text-xs px-2 py-1.5 rounded-lg truncate transition-colors ${i === 3 ? "bg-purple-500/20 text-purple-300" : "text-white/40 hover:text-white/60"}`}>{c}</div>
        ))}
        <div className="mt-auto pt-4 border-t border-white/10">
          <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2 px-1">Characters</p>
          {["Mira","The Watcher","Vessel"].map((c, i) => (
            <div key={i} className="text-xs px-2 py-1 text-white/35 truncate">{c}</div>
          ))}
        </div>
      </div>

      {/* Main editor area */}
      <div className="flex-1 p-6 overflow-hidden relative">
        <p className="text-white/90 font-serif text-lg mb-4 leading-relaxed">The Glass Ocean</p>
        <div className="space-y-2 text-sm text-white/55 leading-relaxed font-light">
          <p>Mira pressed her palm flat against the water. It didn't yield.</p>
          <p>The ocean here was not water at all—it was memory, compressed over centuries into something</p>
          <p className="relative">
            <span className="bg-purple-500/20 text-purple-200 rounded px-0.5">solid and cold and absolute.</span>
          </p>
          <p className="text-white/30 italic mt-2">She had walked across it once before, when she was small enough not to know what it cost.</p>
        </div>

        {/* Blinking cursor */}
        <span className="inline-block w-0.5 h-4 bg-purple-400 animate-pulse ml-0.5 mt-1 align-middle" />

        {/* AI suggestion panel — slides in on hover */}
        <div className="absolute bottom-6 right-4 w-60 rounded-xl border border-purple-500/30 bg-purple-950/80 shadow-xl backdrop-blur-md p-4 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out">
          <div className="flex items-center gap-2 mb-3 text-purple-300 text-xs font-semibold uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5" /> AI Suggestion
          </div>
          <p className="text-xs text-purple-100/80 leading-relaxed italic">"She couldn't remember the price she'd paid — only that it had been paid in full."</p>
          <div className="flex gap-2 mt-3">
            <button className="text-[10px] px-2 py-1 rounded-md bg-purple-500/30 text-purple-200 hover:bg-purple-500/50 transition-colors">Accept</button>
            <button className="text-[10px] px-2 py-1 rounded-md bg-white/5 text-white/40 hover:bg-white/10 transition-colors">Skip</button>
          </div>
        </div>

        {/* Word count bar */}
        <div className="absolute bottom-6 left-6 flex items-center gap-3 text-[10px] text-white/30">
          <span>847 words</span>
          <span>·</span>
          <span>Chapter 3 of 12</span>
        </div>
      </div>
    </div>
  </div>
);

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const parallaxTextRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-element",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.2 }
      );

      if (parallaxTextRef.current) {
        // Gentle horizontal drift — only ±4vw so text stays fully readable
        gsap.fromTo(parallaxTextRef.current,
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
    <main ref={mainRef} className="min-h-screen overflow-x-hidden selection:bg-purple-500/30 selection:text-white" style={{ background: "hsl(220 30% 6%)", color: "hsl(210 20% 96%)" }}>

      {/* ── 1. HERO ── */}
      <section
        className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 pb-16 px-6 sm:px-12 text-center overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 90% 70% at 50% -5%, rgba(168,85,247,0.45) 0%, transparent 65%),
            radial-gradient(ellipse 55% 45% at 85% 65%, rgba(244,114,182,0.22) 0%, transparent 60%),
            radial-gradient(ellipse 45% 35% at 15% 75%, rgba(56,189,248,0.18) 0%, transparent 60%),
            hsl(220 30% 6%)
          `
        }}
      >
        <HeroCanvas />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="hero-element inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-400/40 bg-purple-500/15 backdrop-blur-sm text-sm text-purple-300 font-medium mb-4">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Whimsical Writer 2.0 is live</span>
          </div>

          <h1 className="hero-element text-5xl sm:text-7xl md:text-8xl font-serif font-bold tracking-tight leading-[1.1] text-white">
            Write like you{" "}
            <br className="hidden sm:block" />
            <span
              className="italic font-light"
              style={{ background: "linear-gradient(135deg, #c084fc 0%, #f472b6 45%, #67e8f9 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
            >
              mean it.
            </span>
          </h1>

          <p className="hero-element max-w-2xl mx-auto text-xl sm:text-2xl font-light leading-relaxed" style={{ color: "rgba(210,210,230,0.75)" }}>
            Your AI writing companion — for drafts, stories, and worlds worth building. Never interrupts, always listens.
          </p>

          <div className="hero-element flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {/* Primary — plain <a>-style wrapper so inline style wins */}
            <button
              className="inline-flex items-center justify-center rounded-full px-8 h-14 text-base font-semibold text-white transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              style={{ background: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)", boxShadow: "0 4px 32px rgba(168,85,247,0.45)" }}
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-4 h-4" />
            </button>
            <button
              className="inline-flex items-center justify-center rounded-full px-8 h-14 text-base font-medium transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              style={{ border: "1px solid rgba(168,85,247,0.45)", color: "rgba(210,180,255,0.9)", background: "rgba(168,85,247,0.08)" }}
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              Explore features
            </button>
          </div>
        </div>
      </section>

      {/* ── 2. PARALLAX TEXT ── */}
      <section className="py-24 sm:py-32 overflow-hidden border-t border-white/5" style={{ background: "linear-gradient(135deg, hsl(260 40% 8%) 0%, hsl(220 30% 10%) 100%)" }}>
        <div className="px-8 sm:px-16 w-full">
          <h2
            ref={parallaxTextRef}
            className="font-serif font-bold tracking-tight leading-tight"
            style={{
              fontSize: "clamp(2rem, 5.5vw, 5rem)",
              background: "linear-gradient(90deg, rgba(192,132,252,0.85) 0%, rgba(244,114,182,0.85) 50%, rgba(103,232,249,0.85) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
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
                style={{ background: "linear-gradient(135deg, #a855f7, #f472b6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
              >
                not an autopilot.
              </span>
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              We believe AI shouldn't write your story for you. It should help you write yours better. Whimsical Writer acts as a sounding board, a world-building assistant, and a structural editor — all embedded seamlessly into a distraction-free writing environment.
            </p>
            <ul className="space-y-4 pt-2">
              {[
                { text: "Maintains your unique voice and tone.", color: "#a855f7" },
                { text: "Remembers lore, characters, and settings.", color: "#f472b6" },
                { text: "Suggests alternatives, never overwrites.", color: "#38bdf8" },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-foreground/80">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                  {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="fade-up order-1 md:order-2">
            <EditorMockup />
          </div>
        </div>
      </section>

      {/* ── 4. FEATURES GRID ── */}
      <section id="features" className="py-24 sm:py-32 border-y border-border/50" style={{ background: "linear-gradient(180deg, hsl(260 30% 7%) 0%, hsl(220 25% 9%) 100%)" }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="text-center mb-16 fade-up">
            <h2 className="text-4xl sm:text-5xl font-serif font-bold mb-6">Designed for flow</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Everything you need to finish your draft, elegantly integrated.</p>
          </div>

          <div className="feature-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <PenTool className="w-6 h-6" />,
                title: "Intelligent Drafting",
                desc: "Hit a wall? Ask the AI to brainstorm the next paragraph based on your existing context.",
                from: "#a855f7", to: "#7c3aed",
              },
              {
                icon: <BookOpen className="w-6 h-6" />,
                title: "World Building Tracker",
                desc: "Create interconnected wikis for your universe. Characters, lore, and locations, one click away.",
                from: "#f472b6", to: "#db2777",
              },
              {
                icon: <Layout className="w-6 h-6" />,
                title: "Distraction-free Canvas",
                desc: "A minimal, beautiful editor that fades away when you type, letting your words take centre stage.",
                from: "#38bdf8", to: "#0ea5e9",
              },
              {
                icon: <Feather className="w-6 h-6" />,
                title: "Tone Shaping",
                desc: "Highlight any sentence and ask to make it more descriptive, punchier, or softer.",
                from: "#34d399", to: "#059669",
              },
              {
                icon: <Wand2 className="w-6 h-6" />,
                title: "Plot Structuring",
                desc: "Outline your narrative arcs and let the AI find plot holes before you write 50,000 words.",
                from: "#fbbf24", to: "#d97706",
              },
              {
                icon: <Sparkles className="w-6 h-6" />,
                title: "Export & Share",
                desc: "Generate clean PDFs, DOCX, or share web links to your drafts in a single click.",
                from: "#f87171", to: "#dc2626",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="feature-card group relative p-8 rounded-2xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 30% 30%, ${f.from}14, transparent 70%)` }}
                />
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${f.from}, ${f.to})` }}
                >
                  {f.icon}
                </div>
                <h4 className="text-xl font-semibold mb-3 text-white">{f.title}</h4>
                <p className="text-white/55 leading-relaxed">{f.desc}</p>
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
            style={{ background: "linear-gradient(135deg, #a855f7, #f472b6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
          >
            your tools.
          </span>
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Join novelists, screenwriters, and hobbyists who have found their creative rhythm.
        </p>
      </section>

      {/* ── 6. FINAL CTA ── */}
      <section className="relative py-32 px-6 sm:px-12 text-center overflow-hidden">
        {/* layered glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[120px] -z-10 pointer-events-none" style={{ background: "radial-gradient(ellipse, rgba(168,85,247,0.2) 0%, rgba(244,114,182,0.1) 50%, transparent 70%)" }} />
        <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full blur-[80px] -z-10 pointer-events-none" style={{ background: "rgba(56,189,248,0.07)" }} />

        <div className="max-w-3xl mx-auto fade-up space-y-8">
          <h2 className="text-5xl sm:text-7xl font-serif font-bold">Your next chapter awaits.</h2>
          <p className="text-xl text-muted-foreground">Stop staring at a blank screen. Start building your world.</p>
          <div className="pt-8">
            <Button
              size="lg"
              className="rounded-full px-10 h-16 text-lg text-white font-semibold shadow-2xl hover:-translate-y-1 transition-all"
              style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", boxShadow: "0 8px 40px rgba(168,85,247,0.35)" }}
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">No credit card required. Free tier forever.</p>
          </div>
        </div>
      </section>

      {/* ── 7. FOOTER ── */}
      <footer className="py-12 px-6 sm:px-12 border-t border-border/50 bg-card text-muted-foreground text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)" }}>
              <Feather className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-foreground">Whimsical Writer</span>
          </div>

          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Twitter</a>
            <a href="#" className="hover:text-foreground transition-colors">Discord</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
          </div>

          <div>&copy; {new Date().getFullYear()} Whimsical Writer. All rights reserved.</div>
        </div>
      </footer>
    </main>
  );
}
