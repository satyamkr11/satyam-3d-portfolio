import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, ArrowRight, ChevronLeft, Cpu, Expand, Minus, Plus, RotateCcw } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './components/ui/Icons';
import { SystemsProfile } from './components/ui/SystemsProfile';

const SystemsScene = lazy(() => import('./components/canvas/systems/SystemsOpening'));
class SceneBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error('3D renderer unavailable:', error); this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function SystemsExperience() {
  const [view, setView] = useState<'scene' | 'profile'>('scene');
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const [copyReady, setCopyReady] = useState(false);
  const [introVersion, setIntroVersion] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [quality, setQuality] = useState<'high' | 'balanced'>(() => window.innerWidth < 760 ? 'balanced' : 'high');
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const orbit = useRef({ x: 0, y: 0, zoom: 0 });
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const enterButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const inspectorHeading = useRef<HTMLHeadingElement>(null);
  const onReady = useCallback(() => setReady(true), []);
  const finishIntro = useCallback(() => setIntro(false), []);
  const onUnavailable = useCallback(() => { setUnavailable(true); setView('profile'); }, []);
  const inspect = useCallback(() => { setIntro(false); setInspecting(true); orbit.current = { x: 0, y: 0, zoom: 0 }; }, []);
  const returnToScene = useCallback(() => { restoreFocus.current = true; setInspecting(false); orbit.current = { x: 0, y: 0, zoom: 0 }; if (enterButton.current) { enterButton.current.focus(); restoreFocus.current = false; } }, []);
  const replay = useCallback(() => { setInspecting(false); setIntro(true); setIntroVersion(v => v + 1); orbit.current = { x: 0, y: 0, zoom: 0 }; }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);
  useEffect(() => {
    if (inspecting) inspectorHeading.current?.focus();
    else if (restoreFocus.current && view === 'scene') { enterButton.current?.focus(); restoreFocus.current = false; }
  }, [inspecting, view]);
  useEffect(() => {
    if (!intro || reducedMotion) { setCopyReady(true); return; }
    setCopyReady(false);
    if (!ready) return;
    const timer = window.setTimeout(() => setCopyReady(true), 5500);
    return () => window.clearTimeout(timer);
  }, [intro, introVersion, reducedMotion, ready]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && (event.target.matches('input, textarea, select') || event.target.isContentEditable)) return;
      if (event.key === 'Escape') { if (view === 'profile' && !unavailable) setView('scene'); else returnToScene(); }
      if (view !== 'scene') return;
      if (event.key.toLowerCase() === 'r') replay();
      if (event.key.toLowerCase() === 'i') inspecting ? returnToScene() : inspect();
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault(); setIntro(false);
        orbit.current.x = Math.max(-1, Math.min(1, orbit.current.x + (event.key === 'ArrowLeft' ? -.18 : event.key === 'ArrowRight' ? .18 : 0)));
        orbit.current.y = Math.max(-.6, Math.min(.6, orbit.current.y + (event.key === 'ArrowUp' ? .12 : event.key === 'ArrowDown' ? -.12 : 0)));
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, inspecting, unavailable, inspect, replay, returnToScene]);
  useEffect(() => {
    if (ready || view !== 'scene') return;
    const timeout = window.setTimeout(onUnavailable, 25000);
    return () => window.clearTimeout(timeout);
  }, [ready, view, onUnavailable]);

  return <main className={`systems-experience ${view === 'profile' ? 'reading-mode' : ''} ${ready ? 'scene-ready' : ''} ${inspecting ? 'is-inspecting' : ''} ${reducedMotion ? 'motion-reduced' : ''}`}>
    <a className="skip-link" href="#experience-controls">Skip to experience controls</a>
    <header className="systems-header">
      <button className="systems-brand" onClick={() => { if (view === 'profile') { if (!unavailable) setView('scene'); } else replay(); }} aria-label="Satyam — replay opening"><span className="brand-glyph" aria-hidden="true"><i /><i /><i /></span><span>SATYAM<span className="brand-period">.</span></span></button>
      <span className="header-title">SYSTEMS IN MOTION <span>/ 2026</span></span>
      <nav className="header-nav" aria-label="Primary navigation">
        <button className={view === 'scene' ? 'nav-active' : ''} onClick={() => { if (!unavailable) setView('scene'); }}>The experience</button>
        <button className={view === 'profile' ? 'nav-active' : ''} onClick={() => setView('profile')}>The profile <ArrowUpRight size={13} /></button>
        <a className="header-contact" href="https://www.linkedin.com/in/satyam-kumar-singh-439225303" target="_blank" rel="noreferrer">Let’s talk <ArrowUpRight size={15} /></a>
      </nav>
    </header>
    {view === 'scene' ? <>
      <div className="scene-surface" onPointerDown={event => { pointer.current = { x: event.clientX, y: event.clientY }; }} onPointerMove={event => {
        if (!pointer.current) return;
        const dx = event.clientX - pointer.current.x, dy = event.clientY - pointer.current.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) setIntro(false);
        orbit.current.x = Math.max(-1, Math.min(1, orbit.current.x + dx * .004));
        orbit.current.y = Math.max(-.6, Math.min(.6, orbit.current.y + dy * .003));
        pointer.current = { x: event.clientX, y: event.clientY };
      }} onPointerUp={() => { pointer.current = null; }} onPointerLeave={() => { pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }} onWheel={event => { orbit.current.zoom = Math.max(-1.5, Math.min(2, orbit.current.zoom + event.deltaY * .002)); }}>
        <SceneBoundary onUnavailable={onUnavailable}><Suspense fallback={null}><SystemsScene intro={intro} introVersion={introVersion} inspecting={inspecting} reducedMotion={reducedMotion} quality={quality} orbit={orbit} onReady={onReady} onIntroComplete={finishIntro} onSelect={inspect} onUnavailable={onUnavailable} /></Suspense></SceneBoundary>
      </div>
      <div className="scene-vignette" aria-hidden="true" />
      {!ready && <div className="renderer-loading" role="status"><span className="loading-spark" />Initializing the scene</div>}
      <div className="chapter-marker"><span className="status-dot" /> CHAPTER 01 <span className="marker-divider" /> SYSTEM INITIALIZATION</div>
      <div className="scene-coordinate" aria-hidden="true">SKS—001<br /><span>REALTIME / COMPUTATIONAL CORE</span></div>
      {!inspecting ? <section className={`hero-copy ${copyReady ? 'copy-ready' : 'copy-pending'}`} aria-label="Introduction">
        <div className="hero-eyebrow"><span className="eyebrow-line" /> ENGINEERING A DIFFERENT PERSPECTIVE</div>
        <h1>SATYAM<br />KUMAR <span>SINGH</span><span className="name-period">.</span></h1>
        <p className="hero-roles">ENGINEER. <span>ATHLETE.</span> MENTOR.</p>
        <p className="hero-description">Building intelligent systems.<br />Driven by discipline.</p>
        <div className="hero-actions"><button className="enter-button" ref={enterButton} onClick={inspect} disabled={!ready}>ENTER EXPERIENCE <ArrowUpRight size={19} /></button>{intro ? <button className="text-button" onClick={finishIntro}>SKIP INTRO <ArrowRight size={14} /></button> : <button className="text-button" onClick={replay}>REPLAY INTRO <RotateCcw size={13} /></button>}</div>
        <div className="identity-facts"><span>AI / ML ENGINEERING</span><i /><span>4× NATIONAL CHAMPION</span><i /><span>MATHEMATICS MENTOR</span></div>
      </section> : <section className="core-inspector" aria-labelledby="inspector-title">
        <button className="back-button" onClick={returnToScene}><ChevronLeft size={14} /> BACK TO OVERVIEW</button>
        <span className="hero-eyebrow">01 / INSIDE THE SYSTEM</span>
        <h1 id="inspector-title" ref={inspectorHeading} tabIndex={-1}>Complexity.<br /><span>By design.</span></h1>
        <p>A single core. Independent modules.<br />Built to move together.</p>
        <dl className="core-specifications"><div><dt>01 — CORE</dt><dd>Illuminated energy nucleus</dd></div><div><dt>02 — STRUCTURE</dt><dd>Layered computational modules</dd></div><div><dt>03 — CONNECTION</dt><dd>A system greater than its parts</dd></div></dl>
        <p className="inspector-note">An interactive study in structure and motion.<br />Explore the engineering behind the person.</p>
        <button className="enter-button" onClick={() => setView('profile')}>EXPLORE MY WORK <ArrowUpRight size={18} /></button>
      </section>}
      <div className="core-annotation" aria-hidden="true"><span className="annotation-cross">+</span><span><b>{inspecting ? 'MODULAR ARCHITECTURE' : 'THE CONVERGENCE CORE'}</b><small>{inspecting ? 'INDEPENDENT PARTS. ONE SYSTEM.' : 'ENGINEERING × DISCIPLINE × CURIOSITY'}</small></span><span className="annotation-line" /></div>
      <div className="scene-index" aria-hidden="true"><span>01</span><i /><span>INITIALIZATION</span></div>
      <div className="scene-tools" aria-label="Scene settings">
        <button onClick={() => setReducedMotion(v => !v)} aria-pressed={reducedMotion} title="Toggle reduced motion">{reducedMotion ? 'MOTION OFF' : 'MOTION ON'}<span className={`toggle-track ${reducedMotion ? '' : 'on'}`} /></button>
        <button onClick={() => setQuality(q => q === 'high' ? 'balanced' : 'high')} title="Toggle rendering quality">{quality === 'high' ? 'HIGH QUALITY' : 'BALANCED'}<Cpu size={13} /></button>
      </div>
    </> : <SystemsProfile unavailable={unavailable} />}
    <footer className="systems-footer" id="experience-controls">
      <div className="footer-chapter"><span className="footer-symbol"><ArrowDownRight size={21} /></span><div><span>{view === 'scene' ? 'SYSTEMS IN MOTION' : 'SATYAM KUMAR SINGH'}</span><small>{view === 'scene' ? '01 / The beginning of everything' : 'Engineering · Sport · Mathematics'}</small></div></div>
      {view === 'scene' ? <div className="interaction-hint"><span className="mouse-icon" /> DRAG TO ORBIT <i /> CLICK THE CORE TO EXPLORE</div> : <span className="profile-footer-label">LET’S BUILD SOMETHING INTELLIGENT.</span>}
      <div className="footer-controls">
        {view === 'scene' ? <><div className="zoom-controls"><button onClick={() => { orbit.current.zoom = Math.min(2, orbit.current.zoom + .4); }} aria-label="Zoom out"><Minus size={14} /></button><button onClick={() => { orbit.current.zoom = Math.max(-1.5, orbit.current.zoom - .4); }} aria-label="Zoom in"><Plus size={14} /></button></div><button className="footer-icon" onClick={replay} aria-label="Replay intro" title="Replay intro (R)"><RotateCcw size={16} /></button><button className="footer-reading" onClick={() => setView('profile')}>2D VERSION <ArrowUpRight size={13} /></button></> : !unavailable && <button className="footer-reading" onClick={() => { setView('scene'); setIntro(false); }}><Expand size={14} /> RETURN TO 3D</button>}
        <a className="footer-icon" href="https://github.com/satyamkr11" target="_blank" rel="noreferrer" aria-label="GitHub"><GithubIcon className="social-icon" /></a><a className="footer-icon" href="https://www.linkedin.com/in/satyam-kumar-singh-439225303" target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedinIcon className="social-icon" /></a>
      </div>
    </footer>
  </main>;
}
