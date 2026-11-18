import { useEffect, useRef, useState } from 'react';
import { MS, T } from '../config';
import { CASES } from '../data/cases';
import { LOG_FACTS, MISSIONS, REST_IDS, REST_MORE, TRACK_BY_ID, type Mission } from '../data/missions';
import { BYID, CATNO, CATS, CAT_KEYS, type CatKey } from '../data/projects';
import { logPlace, logSections } from '../lib/logScroll';
import { REDUCED_MOTION as RM } from '../lib/storage';
import { actions, useAppState } from '../state';
import { enterMap } from './view';

const shotUrl = (project: string, file: string) => `${import.meta.env.BASE_URL}shots/${project}/${file}`;
const altOf = (project: string, file: string) => CASES[project]?.shots.find(s => s.file === file)?.alt ?? '';
const isCat = (f: string): f is CatKey => (CAT_KEYS as string[]).includes(f);

/**
 * The screenshots with no box around them: four gold corner marks frame the spot like a viewfinder, and the phones stand on a
 * faint horizon line with their shadows on it. The project's star sits just behind them. Opens the case study.
 * With a mouse, each screen turns on its own to face the pointer (see faceThePointer) and its shadow slides the other way.
 */
function Viewfinder({ m }: { m: Mission }) {
  const s = m.shots!;
  const props = { className: `vf ${s.kind}` };
  const imgs = s.files.slice(0, 3).map((f, i) => (
    <img key={f} className={`i${i + 1}`} src={shotUrl(s.project, f)} alt={altOf(s.project, f)} loading="lazy" decoding="async" />
  ));
  return m.caseId
    ? <button type="button" {...props} onClick={() => actions.openCase(m.caseId!)} aria-label={`Open the ${m.title} case study`}>{imgs}</button>
    : <div {...props}>{imgs}</div>;
}

/** One project, laid out like the intro: text straight on the sky on one side, the screenshots on the other. */
function Card({ m, no }: { m: Mission; no: number }) {
  return (
    <article className="proj">
      {m.shots && <Viewfinder m={m} />}
      <div className="p-text">
        <p className="eyebrow">{String(no).padStart(2, '0')} · {m.meta.split(' · ').slice(1).join(' · ')}</p>
        <h2>{m.title}</h2>
        <p className="lede">{m.one}</p>
        <span className="status">{m.status}</span>
        <dl className="facts">
          {m.tiles.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
        </dl>
        {m.asOf && <p className="asof">{m.asOf}</p>}
        {m.hook && <p className="hook"><b>Hardest problem</b>{m.hook}</p>}
        {m.tracks && (
          <ol className="tracks" aria-label="Selected tracks">
            {m.tracks.map(id => {
              const t = TRACK_BY_ID[id];
              return <li key={id}><span className="no">{CATNO[id]}</span><span className="t">{t.name}</span><span className="g">{t.track!.genre} · {t.track!.length}</span></li>;
            })}
          </ol>
        )}
        {m.stack && <div className="stack">{m.stack.map(s => <span key={s}>{s}</span>)}</div>}
        <div className="links">
          {m.caseId && <button type="button" className="cta" onClick={() => actions.openCase(m.caseId!)}>Read the case study <span aria-hidden="true">→</span></button>}
          {m.links.map(([l, url], i) => (
            <a key={url} className={!m.caseId && i === 0 ? 'cta' : undefined} href={url} target="_blank" rel="noopener">{l} ↗</a>
          ))}
        </div>
      </div>
    </article>
  );
}

/**
 * Turns every screenshot toward the pointer by its own angle: how far the pointer is from that screen's centre sets its
 * --tx / --ty (-1..1, full turn at 450px away). Screens on either side of the pointer turn opposite ways.
 * Only while the pointer is inside that screenshot frame; anywhere else the screens face straight ahead.
 */
function faceThePointer(root: HTMLElement, x: number, y: number) {
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  for (const vf of root.querySelectorAll<HTMLElement>('.vf')) {
    const b = vf.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) continue;
    const inside = x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
    for (const img of vf.querySelectorAll<HTMLElement>('img')) {
      const r = img.getBoundingClientRect();
      img.style.setProperty('--tx', inside ? clamp((x - (r.left + r.width / 2)) / 450).toFixed(3) : '0');
      img.style.setProperty('--ty', inside ? clamp((y - (r.top + r.height / 2)) / 450).toFixed(3) : '0');
    }
  }
}

const RAIL: [id: string, no: string, label: string][] = [
  ['log-intro', '00', 'Intro'],
  ...MISSIONS.map((m, i): [string, string, string] => [`log-${m.id}`, String(i + 1).padStart(2, '0'), m.title]),
  ['log-rest', String(MISSIONS.length + 1).padStart(2, '0'), 'More projects'],
  ['log-end', '∗', 'Map'],
];

/**
 * The mission log: the default first view. It scrolls over the live star map; the camera (CameraRig) follows the scroll from
 * star to star, and the map's own highlights follow along here (the section nearest the middle of the screen is "open").
 * Scrolling on past the end, or the skip button, hands over to the full star map.
 */
export function MissionLog() {
  const view = useAppState(s => s.view);
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('log-intro');
  const [pull, setPull] = useState(0);
  const pullRef = useRef(0);

  // Scroll: rail position and progress, and which star or constellation the map shows open.
  useEffect(() => {
    const el = box.current;
    if (!el || view !== 'log') return;
    let last = '';
    const onScroll = () => {
      const place = logPlace(logSections());
      if (!place) return;
      const s = place.k < 0.5 ? place.a : place.b, f = s.dataset.focus ?? 'intro';
      setActive(s.id);
      el.style.setProperty('--p', (Math.min(1, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100).toFixed(1) + '%');
      if (f === last) return;
      last = f;
      if (BYID[f]) actions.select(f);
      else if (isCat(f)) actions.showList(f);
      else actions.home();
    };
    onScroll();
    // the screenshots face the pointer, each by its own angle (mouse only; re-aimed on scroll as they move under it)
    let px = -1, py = -1;
    const onPointer = (e: PointerEvent) => {
      if (RM || e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      faceThePointer(el, px, py);
    };
    const onScrollAll = () => { onScroll(); if (px >= 0) faceThePointer(el, px, py); };
    el.addEventListener('pointermove', onPointer, { passive: true });
    el.addEventListener('scroll', onScrollAll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('pointermove', onPointer);
      el.removeEventListener('scroll', onScrollAll);
      removeEventListener('resize', onScroll);
    };
  }, [view]);

  // End of the log: scrolling (or dragging) on past the bottom fills the meter, then the map takes over.
  useEffect(() => {
    const el = box.current;
    if (!el || view !== 'log') return;
    const atEnd = () => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const set = (v: number) => {
      pullRef.current = Math.max(0, Math.min(1, v));
      setPull(pullRef.current);
      if (pullRef.current >= 1) { pullRef.current = 0; setPull(0); enterMap(); }
    };
    const wheel = (e: WheelEvent) => {
      if (atEnd() && e.deltaY > 0) set(pullRef.current + e.deltaY / 900);
      else if (e.deltaY < 0 && pullRef.current > 0) set(pullRef.current + e.deltaY / 600);
    };
    let ty: number | null = null;
    const tstart = (e: TouchEvent) => { ty = e.touches[0].clientY; };
    const tmove = (e: TouchEvent) => {
      if (ty == null || !atEnd()) return;
      const dy = ty - e.touches[0].clientY;
      ty = e.touches[0].clientY;
      if (dy > 0) set(pullRef.current + dy / 360);
    };
    const decay = window.setInterval(() => { if (pullRef.current > 0 && !atEnd()) set(pullRef.current - 0.1); }, 120);
    el.addEventListener('wheel', wheel, { passive: true });
    el.addEventListener('touchstart', tstart, { passive: true });
    el.addEventListener('touchmove', tmove, { passive: true });
    return () => {
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('touchstart', tstart);
      el.removeEventListener('touchmove', tmove);
      clearInterval(decay);
    };
  }, [view]);

  // Coming back from the map starts the log from the top.
  useEffect(() => {
    if (view === 'log' && box.current && box.current.scrollTop > 0) box.current.scrollTo({ top: 0 });
  }, [view]);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  const introDelay = (i: number) => ({ animationDelay: `${MS(T.logIntro * 1000 + i * 140)}ms` });

  return (
    <div className="log" ref={box} inert={view !== 'log'} aria-hidden={view !== 'log'}>
      <div className="log-veil" aria-hidden="true" />
      <button type="button" className="log-skip rise" style={introDelay(5)} onClick={enterMap}>Skip to the map <span aria-hidden="true">↘</span></button>

      <nav className="log-rail rise" style={introDelay(5)} aria-label="Projects">
        <span className="fill" />
        {RAIL.map(([id, no, label]) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : undefined} onClick={e => { e.preventDefault(); go(id); }}>
            <b>{no}</b>{label}
          </a>
        ))}
      </nav>

      <section className="log-intro" id="log-intro" data-focus="intro">
        <div className="intro-in">
          <p className="eyebrow rise" style={introDelay(0)}>Portfolio</p>
          <h1 className="rise" style={introDelay(1)}>Junsang Yoon,<br /><em>solo app developer.</em></h1>
          <p className="lede rise" style={introDelay(2)}>I take products from idea to store launch on my own: design, app, backend, payments and the launch itself.</p>
          <dl className="facts rise" style={introDelay(3)}>
            {LOG_FACTS.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="begin rise" style={introDelay(4)}>
            <button type="button" onClick={() => go(`log-${MISSIONS[0].id}`)}>See projects <i aria-hidden="true">↓</i></button>
          </p>
        </div>
      </section>

      {MISSIONS.map((m, i) => (
        <section key={m.id} id={`log-${m.id}`} className={m.side === 'r' ? 'r' : undefined} data-focus={m.focus}>
          <Card m={m} no={i + 1} />
        </section>
      ))}

      <section id="log-rest" className="c" data-focus="rest">
        <div className="rest chart">
          <p className="eyebrow">More projects</p>
          <h2>Smaller tools, work in progress, experiments</h2>
          <p>Everything else I've started since March 2026. Each one is a star on the map.</p>
          <div className="grid">
            {REST_IDS.map(id => {
              const p = BYID[id];
              return (
                <article className="mini" key={id}>
                  <div className="top"><span>{CATS[p.cat].label}</span><span>{CATNO[id]}</span></div>
                  <b>{p.name}</b><p>{p.one}</p>
                  <span className={`st${p.status === 'live' ? ' live' : ''}`}>{p.statusText}</span>
                </article>
              );
            })}
            <article className="mini">
              <div className="top"><span>Lab · Web · Mobile</span><span>+{REST_MORE}</span></div>
              <b>Prototypes and lab work</b>
              <p>A chart-pattern trading bot, an L-system tree generator, music theory lessons and more.</p>
              <span className="st">On the map</span>
            </article>
          </div>
        </div>
      </section>

      <section id="log-end" className="log-end" data-focus="map">
        <p className="eyebrow">All projects</p>
        <h2>Everything, <em>on one map.</em></h2>
        <p>Every project and track is a star on the map behind this page.</p>
        <div className="pull" style={{ '--pull': `${Math.round(pull * 100)}%` } as React.CSSProperties}>
          <span>{pull > 0 ? 'Opening the map…' : 'Keep scrolling'}</span>
          <span className="meter"><i /></span>
        </div>
        <button type="button" className="enter" onClick={enterMap}>Open the map <span aria-hidden="true">→</span></button>
        <p className="log-foot">© 2026 Cosmic Syntax by Junsang Yoon</p>
      </section>
    </div>
  );
}
