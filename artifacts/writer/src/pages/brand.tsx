import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { useState } from "react";

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─── Color palette ───────────────────────────────────────────────────────────
const colors = [
  {
    name: "Inkwell",
    role: "Primary / Foreground",
    hex: "#1A1F35",
    hsl: "220 30% 12%",
    usage: "Headlines, body text, icon fills, dark backgrounds",
    text: "white",
  },
  {
    name: "Parchment",
    role: "Background / Canvas",
    hex: "#F5F1EB",
    hsl: "40 33% 96%",
    usage: "App background, large surface areas, paper metaphor",
    text: "#1A1F35",
  },
  {
    name: "Luminance",
    role: "Accent / AI Intelligence",
    hex: "#A78BFA",
    hsl: "260 60% 65%",
    usage: "CTAs, AI features, links, interactive states, Nib's ink drop",
    text: "white",
  },
  {
    name: "Vellum",
    role: "Card / Elevated Surface",
    hex: "#FAF8F4",
    hsl: "40 30% 98%",
    usage: "Card backgrounds, popovers, elevated UI elements",
    text: "#1A1F35",
  },
  {
    name: "Sepia",
    role: "Muted Foreground",
    hex: "#5A6070",
    hsl: "220 15% 40%",
    usage: "Secondary text, captions, metadata, placeholders",
    text: "white",
  },
  {
    name: "Vellum Border",
    role: "Borders / Dividers",
    hex: "#DDD8CF",
    hsl: "40 20% 88%",
    usage: "Subtle separators, input borders, card edges",
    text: "#1A1F35",
  },
];

// ─── Typography scale ─────────────────────────────────────────────────────────
const typeScale = [
  { label: "Display", size: "text-6xl", weight: "font-bold", family: "font-serif", sample: "Write like you mean it." },
  { label: "Headline 1", size: "text-4xl", weight: "font-bold", family: "font-serif", sample: "Stories worth telling." },
  { label: "Headline 2", size: "text-2xl", weight: "font-semibold", family: "font-serif", sample: "Your world, your rules." },
  { label: "Headline 3", size: "text-xl", weight: "font-medium", family: "font-serif", sample: "Every chapter begins with a word." },
  { label: "Body Large", size: "text-lg", weight: "font-normal", family: "font-sans", sample: "Whimsical Writer understands your narrative the way a careful reader would — not just the words, but the intention behind them." },
  { label: "Body", size: "text-base", weight: "font-normal", family: "font-sans", sample: "The AI works alongside your instincts, not against them. It listens before it speaks, and it only speaks when asked." },
  { label: "Caption", size: "text-sm", weight: "font-normal", family: "font-sans", sample: "Document autosaved · 432 words · Chapter 3 of 12" },
  { label: "Mono", size: "text-sm", weight: "font-normal", family: "font-mono", sample: "const story = await write({ voice: 'yours' });" },
];

// ─── Voice examples ───────────────────────────────────────────────────────────
const voiceExamples = [
  {
    context: "Empty state",
    do: "Your first draft is waiting. Start anywhere.",
    dont: "No documents yet! Click the + button to create your first document.",
  },
  {
    context: "AI suggestion",
    do: "One thought: the pacing here slows right when your reader is most alert.",
    dont: "AI Tip: Your writing pace could be improved for better reader engagement!",
  },
  {
    context: "Error message",
    do: "Something went wrong saving that. Your words are safe — try again.",
    dont: "Error 500: Internal server error. Please refresh the page.",
  },
  {
    context: "Onboarding",
    do: "Tell us what you're working on. We'll get out of your way.",
    dont: "Welcome to Whimsical Writer! Complete your profile to get started.",
  },
];

// ─── CopyButton ───────────────────────────────────────────────────────────────
function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={copy}
      className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 p-1 rounded hover:bg-black/10"
      title="Copy"
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────
function Section({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: "power2.out",
        scrollTrigger: { trigger: ref.current, start: "top 80%" },
      }
    );
  }, []);
  return (
    <section ref={ref} id={id} className="py-16 border-t border-border">
      <div className="mb-10">
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
      </div>
      {children}
    </section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function BrandPage() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroRef.current) return;
    const els = heroRef.current.querySelectorAll(".hero-el");
    gsap.fromTo(els, { opacity: 0, y: 30 }, {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out", delay: 0.2,
    });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/90 backdrop-blur border-b border-border px-8 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to site
        </Link>
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Whimsical Writer · Brand Kit</p>
        <div className="w-24" />
      </nav>

      <div className="max-w-5xl mx-auto px-8">
        {/* Hero */}
        <div ref={heroRef} className="pt-20 pb-16">
          <p className="hero-el text-xs font-mono uppercase tracking-widest text-accent mb-6">Brand Standards · v1.0</p>
          <h1 className="hero-el font-serif text-7xl font-bold leading-none tracking-tight mb-6">
            The look of<br />
            <em className="text-accent not-italic">Whimsical Writer.</em>
          </h1>
          <p className="hero-el text-xl text-muted-foreground max-w-xl leading-relaxed">
            Everything a designer, developer, or writer needs to speak the Whimsical Writer visual language — consistently, beautifully, and without overthinking it.
          </p>
        </div>

        {/* ── Mascot ──────────────────────────────────────────────────── */}
        <Section id="mascot" label="01 · Mascot">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="font-serif text-4xl font-bold mb-4">Meet Nib.</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Nib is a moth — nocturnal like every serious writer, drawn to light like every serious idea.
                Its wings carry the faint text of unfinished manuscripts. The left antenna ends in an ink drop
                (the raw material), the right in a quill nib (the craft). Nib doesn't rush. It waits.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Nib can appear curious, still, or mid-flight — never frantic. The character should always feel
                like it belongs in the margins of a beautiful old book, not on a startup pitch deck.
              </p>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  <p className="text-sm text-muted-foreground">Never scale Nib below 24×24px — the detail disappears</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  <p className="text-sm text-muted-foreground">The full illustration is for hero contexts only (landing, splash, about)</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  <p className="text-sm text-muted-foreground">The icon mark is for UI contexts, favicons, and tight spaces</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  <p className="text-sm text-muted-foreground">Never add drop shadows, glow effects, or outline strokes to Nib</p>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              {/* Full illustration */}
              <div className="rounded-2xl bg-card border border-border p-8 flex flex-col items-center">
                <img
                  src={`${BASE}/mascot-full.png`}
                  alt="Nib — full illustration"
                  className="w-56 h-56 object-contain"
                />
                <p className="mt-4 text-xs font-mono text-muted-foreground uppercase tracking-widest">Full Illustration</p>
                <p className="text-xs text-muted-foreground mt-1">Hero contexts · 200px min</p>
              </div>

              {/* Icon + SVG row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-card border border-border p-6 flex flex-col items-center">
                  <img
                    src={`${BASE}/mascot-icon.png`}
                    alt="Nib — icon mark"
                    className="w-20 h-20 object-contain"
                  />
                  <p className="mt-3 text-xs font-mono text-muted-foreground uppercase tracking-widest text-center">Icon Mark</p>
                  <p className="text-xs text-muted-foreground mt-1 text-center">UI · favicon · 24px+</p>
                </div>
                <div className="rounded-2xl bg-[#1A1F35] border border-border p-6 flex flex-col items-center">
                  <img
                    src={`${BASE}/mascot-icon.png`}
                    alt="Nib — icon mark on dark"
                    className="w-20 h-20 object-contain"
                  />
                  <p className="mt-3 text-xs font-mono text-[#a78bfa] uppercase tracking-widest text-center">On Inkwell</p>
                  <p className="text-xs text-[#a78bfa]/60 mt-1 text-center">Dark surface variant</p>
                </div>
              </div>

              {/* SVG lockup preview */}
              <div className="rounded-2xl bg-card border border-border p-6 flex items-center gap-4">
                <img src={`${BASE}/mascot.svg`} alt="Nib SVG" className="w-12 h-12 object-contain" />
                <div>
                  <p className="text-sm font-medium">mascot.svg</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Scalable vector · any resolution · dark/light safe</p>
                </div>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Wordmark ──────────────────────────────────────────────────── */}
        <Section id="wordmark" label="02 · Logo & Wordmark">
          <h2 className="font-serif text-4xl font-bold mb-10">The lockups.</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Light horizontal */}
            <div className="rounded-2xl bg-card border border-border p-10 flex items-center justify-center gap-4">
              <img src={`${BASE}/mascot-icon.png`} alt="Nib" className="w-10 h-10 object-contain" />
              <span className="font-serif text-2xl font-bold text-foreground tracking-tight">Whimsical Writer</span>
            </div>
            {/* Dark horizontal */}
            <div className="rounded-2xl bg-[#1A1F35] border border-border p-10 flex items-center justify-center gap-4">
              <img src={`${BASE}/mascot-icon.png`} alt="Nib" className="w-10 h-10 object-contain" />
              <span className="font-serif text-2xl font-bold text-[#F5F1EB] tracking-tight">Whimsical Writer</span>
            </div>
            {/* Stacked light */}
            <div className="rounded-2xl bg-card border border-border p-10 flex flex-col items-center justify-center gap-3">
              <img src={`${BASE}/mascot-icon.png`} alt="Nib" className="w-16 h-16 object-contain" />
              <div className="text-center">
                <p className="font-serif text-xl font-bold">Whimsical Writer</p>
                <p className="text-xs text-muted-foreground tracking-widest uppercase mt-0.5 font-mono">AI Writing Companion</p>
              </div>
            </div>
            {/* Accent stacked */}
            <div className="rounded-2xl bg-[#F5F1EB] border border-border p-10 flex flex-col items-center justify-center gap-3"
                 style={{ background: "linear-gradient(135deg, #F5F1EB 0%, #EDE8E0 100%)" }}>
              <img src={`${BASE}/mascot-full.png`} alt="Nib full" className="w-20 h-20 object-contain" />
              <span className="font-serif text-xl font-bold text-[#1A1F35] italic">Whimsical Writer</span>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-muted/40 border border-border p-6">
            <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-4">Wordmark typeface</p>
            <p className="font-serif text-5xl font-bold text-foreground mb-2">Georgia</p>
            <p className="text-sm text-muted-foreground">
              Georgia is used exclusively for the wordmark and all display headlines. It carries the weight of
              a well-loved typeface — not the novelty of a new one. Substitute with any humanist serif if Georgia
              is unavailable, but never use a geometric or grotesque sans for the wordmark.
            </p>
          </div>
        </Section>

        {/* ── Color Palette ─────────────────────────────────────────────── */}
        <Section id="colors" label="03 · Color Palette">
          <h2 className="font-serif text-4xl font-bold mb-10">Six colors. No more.</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {colors.map((c) => (
              <div key={c.name} className="rounded-2xl overflow-hidden border border-border group">
                <div
                  className="h-28 flex items-end p-4"
                  style={{ backgroundColor: c.hex }}
                >
                  <span className="font-serif text-xl font-bold" style={{ color: c.text }}>{c.name}</span>
                </div>
                <div className="bg-card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-mono text-muted-foreground">{c.hex}</p>
                    <CopyButton value={c.hex} />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-mono text-muted-foreground">hsl({c.hsl})</p>
                    <CopyButton value={`hsl(${c.hsl})`} />
                  </div>
                  <p className="text-xs font-medium pt-1">{c.role}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{c.usage}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Color pairing rules */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#1A1F35] p-6 text-[#F5F1EB]">
              <p className="text-xs font-mono text-[#a78bfa] uppercase tracking-widest mb-3">Primary Dark</p>
              <p className="font-serif text-lg font-bold">Inkwell on Parchment</p>
              <p className="text-[#F5F1EB]/60 text-sm mt-1">The default. Use everywhere.</p>
            </div>
            <div className="rounded-xl bg-[#a78bfa] p-6 text-white">
              <p className="text-xs font-mono text-white/60 uppercase tracking-widest mb-3">Accent</p>
              <p className="font-serif text-lg font-bold">Luminance on White</p>
              <p className="text-white/70 text-sm mt-1">CTAs, AI, interactive moments.</p>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] border border-[#DDD8CF] p-6 text-[#1A1F35]">
              <p className="text-xs font-mono text-[#5A6070] uppercase tracking-widest mb-3">Neutral</p>
              <p className="font-serif text-lg font-bold">Sepia on Vellum</p>
              <p className="text-[#5A6070] text-sm mt-1">Supporting text, metadata, UI.</p>
            </div>
          </div>
        </Section>

        {/* ── Typography ────────────────────────────────────────────────── */}
        <Section id="typography" label="04 · Typography">
          <h2 className="font-serif text-4xl font-bold mb-4">Two typefaces. One voice.</h2>
          <p className="text-muted-foreground mb-12 max-w-xl">
            Georgia carries the brand's warmth and literary authority. Inter handles everything else — clean, legible, never precious.
          </p>

          <div className="space-y-1">
            {typeScale.map((t) => (
              <div key={t.label} className="group flex items-baseline gap-8 py-5 border-b border-border hover:bg-muted/20 rounded-xl px-4 -mx-4 transition-colors">
                <div className="w-28 shrink-0">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest leading-tight">{t.label}</p>
                  <p className="text-xs text-muted-foreground/60 mt-0.5">{t.family.replace("font-", "")} · {t.size.replace("text-", "")}</p>
                </div>
                <p className={`${t.size} ${t.weight} ${t.family} text-foreground leading-snug flex-1`}>
                  {t.sample}
                </p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Moodboard ────────────────────────────────────────────────── */}
        <Section id="moodboard" label="05 · Mood Board">
          <h2 className="font-serif text-4xl font-bold mb-4">The feeling.</h2>
          <p className="text-muted-foreground mb-10 max-w-xl">
            Candlelight. Aged manuscripts. A glowing ink drop falling into darkness.
            Whimsical Writer lives in the hours between midnight and 3am.
          </p>
          <div className="rounded-2xl overflow-hidden border border-border">
            <img
              src={`${BASE}/brand-moodboard.jpg`}
              alt="Whimsical Writer brand mood board"
              className="w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[
              { label: "Aged Manuscript", desc: "Warm parchment, ink-stained, handwritten" },
              { label: "Luminous Drop", desc: "AI as a single point of light in darkness" },
              { label: "Open Candlelit Book", desc: "Late-night sessions, intimate, unhurried" },
              { label: "Ink in Flight", desc: "Creativity as motion, not product feature" },
            ].map((q) => (
              <div key={q.label} className="bg-card rounded-xl border border-border p-4">
                <p className="text-sm font-medium mb-1">{q.label}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{q.desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Voice & Tone ──────────────────────────────────────────────── */}
        <Section id="voice" label="06 · Voice & Tone">
          <h2 className="font-serif text-4xl font-bold mb-4">Write like you mean it.</h2>
          <p className="text-muted-foreground mb-10 max-w-xl">
            The brand voice is a thoughtful editor, not a tech product. Quiet confidence. No exclamation points.
            Never oversells. Trusts the writer to be smart.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { trait: "Precise", desc: "Every word chosen. Nothing filler, nothing padded." },
              { trait: "Unhurried", desc: "No countdown timers. No 'Act now!' Copy breathes." },
              { trait: "Literate", desc: "Comfortable with metaphor. Not afraid of a semicolon." },
            ].map((t) => (
              <div key={t.trait} className="rounded-xl bg-card border border-border p-6">
                <p className="font-serif text-2xl font-bold mb-2">{t.trait}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {voiceExamples.map((v) => (
              <div key={v.context} className="rounded-xl border border-border overflow-hidden">
                <div className="bg-muted/40 px-5 py-2.5 border-b border-border">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">{v.context}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="p-5 border-r border-border">
                    <p className="text-xs font-mono text-accent uppercase tracking-widest mb-2">Do</p>
                    <p className="text-sm leading-relaxed font-medium">"{v.do}"</p>
                  </div>
                  <div className="p-5 bg-muted/20">
                    <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2">Don't</p>
                    <p className="text-sm leading-relaxed text-muted-foreground line-through">"{v.dont}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Assets ───────────────────────────────────────────────────── */}
        <Section id="assets" label="07 · Assets">
          <h2 className="font-serif text-4xl font-bold mb-4">Download everything.</h2>
          <p className="text-muted-foreground mb-10 max-w-xl">
            All brand assets live in <code className="font-mono text-sm bg-muted px-1.5 py-0.5 rounded">/public</code> in the writer artifact. Use relative paths with <code className="font-mono text-sm bg-muted px-1.5 py-0.5 rounded">BASE_URL</code> prefix.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { file: "mascot-full.png", desc: "Full illustration, transparent PNG, 1024px", use: "Hero sections, about page" },
              { file: "mascot-icon.png", desc: "Icon mark, transparent PNG, 512px", use: "UI, favicon, small contexts" },
              { file: "mascot.svg", desc: "Vector SVG, scalable, all sizes", use: "Any resolution, dark/light safe" },
              { file: "brand-moodboard.jpg", desc: "Mood board, 1024px JPEG", use: "Presentations, social posts" },
              { file: "opengraph.jpg", desc: "OG share image, 1200×630", use: "Social media cards" },
              { file: "favicon.svg", desc: "App favicon, SVG", use: "Browser tab, bookmarks" },
            ].map((a) => (
              <a
                key={a.file}
                href={`${BASE}/${a.file}`}
                download
                className="group rounded-xl border border-border bg-card p-5 hover:border-accent/50 hover:bg-card transition-all"
              >
                <p className="text-sm font-mono font-medium group-hover:text-accent transition-colors">{a.file}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{a.desc}</p>
                <p className="text-xs text-muted-foreground/60 mt-2 border-t border-border pt-2">{a.use}</p>
              </a>
            ))}
          </div>
        </Section>

        {/* Footer */}
        <footer className="py-16 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={`${BASE}/mascot-icon.png`} alt="Nib" className="w-6 h-6 object-contain" />
            <span className="font-serif text-sm font-bold">Whimsical Writer</span>
            <span className="text-muted-foreground text-sm">·</span>
            <span className="text-muted-foreground text-sm font-mono">Brand Kit v1.0</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Questions about the brand? Open a conversation with Nib.
          </p>
        </footer>
      </div>
    </div>
  );
}
