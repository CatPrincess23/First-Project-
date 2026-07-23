import { useEffect, useRef, useState } from "react";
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
    
    // Check for WebGL support
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return; // Fallback to CSS styles (handled by parent className)

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    containerRef.current.appendChild(renderer.domElement);

    // Create elegant ink/neural particles
    const particleCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    
    const colorLight = new THREE.Color(0xa78bfa); // Soft purple
    const colorDark = new THREE.Color(0xd8b4fe);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      // Spread them in a wide cylinder
      const radius = 20 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      
      positions[i3] = Math.cos(theta) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 60;
      positions[i3 + 2] = Math.sin(theta) * radius;

      const mixedColor = colorLight.clone().lerp(colorDark, Math.random());
      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
      
      scales[i] = Math.random();
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    // Custom shader material for soft glowing dots
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
      },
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
          float alpha = smoothstep(0.5, 0.1, d) * 0.6;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX - window.innerWidth / 2) * 0.05;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.05;
    };

    window.addEventListener('mousemove', onMouseMove);

    let frame = 0;
    let time = 0;
    
    const animate = () => {
      frame = requestAnimationFrame(animate);
      time += 0.01;
      
      material.uniforms.time.value = time;
      
      targetX = mouseX * 0.05;
      targetY = mouseY * 0.05;
      
      particles.rotation.y += 0.001 + (targetX - particles.rotation.y) * 0.02;
      particles.rotation.x += (targetY - particles.rotation.x) * 0.02;

      renderer.render(scene, camera);
    };
    
    animate();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 pointer-events-none z-0 opacity-40 dark:opacity-60 overflow-hidden mix-blend-screen"
    />
  );
};

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const parallaxTextRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Initial hero reveal
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-element",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: "power3.out", delay: 0.2 }
      );

      // Parallax huge text
      if (parallaxTextRef.current) {
        gsap.to(parallaxTextRef.current, {
          scrollTrigger: {
            trigger: parallaxTextRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
          x: "-20vw",
          ease: "none"
        });
      }

      // Stagger features
      gsap.fromTo(
        ".feature-card",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".feature-grid",
            start: "top 80%",
          }
        }
      );

      // Fade up generic sections
      gsap.utils.toArray(".fade-up").forEach((element: any) => {
        gsap.fromTo(
          element,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: element,
              start: "top 85%",
            }
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef} className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-accent/30 selection:text-foreground">
      {/* 1. Hero Section */}
      <section className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 pb-16 px-6 sm:px-12 text-center overflow-hidden">
        <HeroCanvas />
        
        {/* Subtle CSS fallback background if WebGL fails */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/10 via-background to-background -z-10" />

        <div ref={heroTextRef} className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="hero-element inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/50 bg-background/50 backdrop-blur-sm text-sm text-muted-foreground font-medium mb-4">
            <Sparkles className="w-4 h-4 text-accent" />
            <span>Whimsical Writer 2.0 is live</span>
          </div>
          
          <h1 className="hero-element text-5xl sm:text-7xl md:text-8xl font-serif font-bold tracking-tight text-foreground leading-[1.1]">
            Write like you <br className="hidden sm:block" />
            <span className="italic text-accent/80 font-light">mean it.</span>
          </h1>
          
          <p className="hero-element max-w-2xl mx-auto text-xl sm:text-2xl text-muted-foreground font-light leading-relaxed">
            Your AI writing companion — for drafts, stories, and worlds worth building. Never interrupts, always listens.
          </p>
          
          <div className="hero-element flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              className="rounded-full px-8 h-14 text-base bg-foreground text-background hover:bg-foreground/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="rounded-full px-8 h-14 text-base border-border/50 hover:bg-accent/5 transition-all"
              onClick={() => {
                document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Explore features
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Parallax Text Section */}
      <section className="py-24 sm:py-32 overflow-hidden border-t border-border/50 bg-secondary/30">
        <div className="px-6 w-full whitespace-nowrap opacity-10">
          <h2 
            ref={parallaxTextRef}
            className="text-[12vw] font-serif font-bold tracking-tighter"
            style={{ transform: "translateX(20vw)" }}
          >
            The blank page is no longer lonely.
          </h2>
        </div>
      </section>

      {/* 3. The Companion Showcase */}
      <section className="py-24 sm:py-32 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="fade-up space-y-6">
            <h3 className="text-3xl sm:text-5xl font-serif font-bold leading-tight">
              A partner, <br />
              <span className="text-muted-foreground italic font-light">not an autopilot.</span>
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              We believe AI shouldn't write your story for you. It should help you write yours better. Whimsical Writer acts as a sounding board, a world-building assistant, and a structural editor—all embedded seamlessly into a distraction-free writing environment.
            </p>
            <ul className="space-y-4 pt-4">
              {[
                "Maintains your unique voice and tone.",
                "Remembers lore, characters, and settings.",
                "Suggests alternatives, never overwrites."
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-foreground/80">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="fade-up relative h-[500px] rounded-3xl border border-border/50 bg-card/50 overflow-hidden shadow-2xl backdrop-blur-sm group">
            {/* Mockup UI representation */}
            <div className="absolute inset-0 bg-gradient-to-br from-background/80 to-muted/80 z-0" />
            <div className="absolute top-0 w-full h-12 border-b border-border/50 flex items-center px-4 gap-2 z-10 bg-background/50 backdrop-blur-md">
              <div className="w-3 h-3 rounded-full bg-border/80" />
              <div className="w-3 h-3 rounded-full bg-border/80" />
              <div className="w-3 h-3 rounded-full bg-border/80" />
            </div>
            
            <div className="absolute inset-x-8 top-20 bottom-8 z-10 space-y-4">
              <div className="h-6 w-3/4 rounded bg-foreground/10 animate-pulse" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-muted-foreground/20" />
                <div className="h-3 w-full rounded bg-muted-foreground/20" />
                <div className="h-3 w-5/6 rounded bg-muted-foreground/20" />
              </div>
              <div className="space-y-2 pt-6">
                <div className="h-3 w-full rounded bg-muted-foreground/20" />
                <div className="h-3 w-4/5 rounded bg-muted-foreground/20" />
              </div>
              
              {/* Floating AI panel */}
              <div className="absolute bottom-4 right-0 w-64 rounded-xl border border-border/50 bg-card/90 shadow-xl backdrop-blur-md p-4 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out">
                <div className="flex items-center gap-2 mb-3 text-accent text-sm font-medium">
                  <Wand2 className="w-4 h-4" /> Suggestion
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full rounded bg-accent/20" />
                  <div className="h-2 w-4/5 rounded bg-accent/20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features Grid */}
      <section id="features" className="py-24 sm:py-32 bg-secondary/30 border-y border-border/50">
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
                desc: "Hit a wall? Ask the AI to brainstorm the next paragraph based on your existing context."
              },
              {
                icon: <BookOpen className="w-6 h-6" />,
                title: "World Building Tracker",
                desc: "Create interconnected wikis for your universe. Characters, lore, and locations, one click away."
              },
              {
                icon: <Layout className="w-6 h-6" />,
                title: "Distraction-free Canvas",
                desc: "A minimal, beautiful editor that fades away when you type, letting your words take center stage."
              },
              {
                icon: <Feather className="w-6 h-6" />,
                title: "Tone Shaping",
                desc: "Highlight any sentence and ask to make it more descriptive, punchier, or softer."
              },
              {
                icon: <Wand2 className="w-6 h-6" />,
                title: "Plot Structuring",
                desc: "Outline your narrative arcs and let the AI find plot holes before you write 50,000 words."
              },
              {
                icon: <Sparkles className="w-6 h-6" />,
                title: "Export & Share",
                desc: "Generate clean PDFs, DOCX, or share web links to your drafts in a single click."
              }
            ].map((f, i) => (
              <div key={i} className="feature-card group relative p-8 rounded-2xl border border-border/50 bg-card hover:border-accent/50 transition-colors duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />
                <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center text-foreground mb-6 group-hover:scale-110 group-hover:text-accent transition-all duration-300">
                  {f.icon}
                </div>
                <h4 className="text-xl font-semibold mb-3">{f.title}</h4>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Stat / Emotion Section */}
      <section className="py-32 px-6 sm:px-12 max-w-4xl mx-auto text-center fade-up">
        <h2 className="text-4xl sm:text-6xl font-serif font-bold leading-tight mb-8">
          Words flow better when you aren't fighting your tools.
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
          Join thousands of novelists, screenwriters, and hobbyists who have found their creative rhythm.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-border/50">
          {[
            { label: "Words Written", value: "450M+" },
            { label: "Active Worlds", value: "12,000+" },
            { label: "Writers Block", value: "Cured" },
            { label: "Coffee Consumed", value: "Countless" },
          ].map((s, i) => (
            <div key={i}>
              <div className="text-3xl font-bold font-serif mb-2">{s.value}</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="py-24 bg-card border-y border-border/50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="text-center mb-16 fade-up">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold">Loved by storytellers.</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "It's the first AI tool that feels like a respectful editor rather than an overeager intern. It completely changed my drafting process.",
                author: "Elara Vance",
                role: "Sci-Fi Novelist"
              },
              {
                quote: "The world-building integration is unmatched. When I forget the name of the tavern from chapter 3, Whimsical Writer remembers.",
                author: "Julian Reed",
                role: "Fantasy Author"
              },
              {
                quote: "I use it purely for its clean, distraction-free interface. The AI features are just a brilliant bonus when I hit a wall.",
                author: "Sarah Chen",
                role: "Memoirist"
              }
            ].map((t, i) => (
              <div key={i} className="fade-up p-8 rounded-2xl border border-border/50 bg-background/50 hover:bg-background transition-colors">
                <p className="text-lg italic text-foreground/80 mb-6">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <div className="font-medium text-foreground">{t.author}</div>
                  <div className="text-sm text-muted-foreground">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section className="relative py-32 px-6 sm:px-12 text-center overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/10 rounded-full blur-[100px] -z-10 pointer-events-none" />
        
        <div className="max-w-3xl mx-auto fade-up space-y-8">
          <h2 className="text-5xl sm:text-7xl font-serif font-bold">Your next chapter awaits.</h2>
          <p className="text-xl text-muted-foreground">Stop staring at a blank screen. Start building your world.</p>
          <div className="pt-8">
            <Button 
              size="lg" 
              className="rounded-full px-10 h-16 text-lg bg-foreground text-background hover:bg-foreground/90 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
              onClick={() => setLocation("/sign-up")}
            >
              Start writing free <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">No credit card required. Free tier forever.</p>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="py-12 px-6 sm:px-12 border-t border-border/50 bg-card text-muted-foreground text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-accent/20 flex items-center justify-center">
              <Feather className="w-3 h-3 text-accent" />
            </div>
            <span className="font-semibold text-foreground">Whimsical Writer</span>
          </div>
          
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Twitter</a>
            <a href="#" className="hover:text-foreground transition-colors">Discord</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
          </div>
          
          <div>
            &copy; {new Date().getFullYear()} Whimsical Writer. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}