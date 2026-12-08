import { useEffect, useRef, useState } from 'react';
import { MAP_ENABLED, MS, T } from '../config';
import { EXPERIENCE } from '../data/experience';
import { Timeline } from './Timeline';
import { PROFILE } from '../data/profile';
import { CASES } from '../data/cases';
import { MISSIONS, REST_IDS, REST_MORE, TRACK_BY_ID, type Mission } from '../data/missions';
import { BYID, CATS, CAT_KEYS, type CatKey } from '../data/projects';
import { logPlace, logSections } from '../lib/logScroll';
import { REDUCED_MOTION as RM } from '../lib/storage';
import { actions, useAppState } from '../state';
import { Growth } from './Growth';
import { ZoomView } from './ZoomView';
import { enterMap } from './view';

const shotUrl = (project: string, file: string) => `${import.meta.env.BASE_URL}shots/${project}/${file}`;
const altOf = (project: string, file: string) => CASES[project]?.shots.find(s => s.file === file)?.alt ?? '';
const isCat = (f: string): f is CatKey => (CAT_KEYS as string[]).includes(f);

/**
 * The screenshots as a ring carousel inside a frame of four gold corner marks: one screen large at the front, its neighbours
 * turned away and faded at the sides, the rest hidden behind. It turns by itself every 5.6 seconds, videos included (not while hovered), or
 * by clicking a side screen; clicking the front screen shows it enlarged (Escape or a click closes it). Sizes come from the frame's own width
 * and height (container units), so nothing overflows or floats in empty space. With a mouse inside the frame, the screens also
 * lean toward the pointer (see faceThePointer), and the stacked plates behind each one show its thickness as it turns.
 */
// The phone's body: dark plates stacked 1px apart behind each screenshot, so a tilted screen shows a rounded side edge.
const EDGE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const isVideo = (f: string) => f.endsWith('.mp4');
// Wide shots keep their own shape: once a screenshot or clip knows its size, its slide takes that aspect ratio.
const fitSlide = (el: HTMLImageElement | HTMLVideoElement, w: number, h: number) => {
  if (w && h) el.closest<HTMLElement>('.slide')?.style.setProperty('--ar', (w / h).toFixed(4));
};

function Viewfinder({ m, on, near }: { m: Mission; on: boolean; near: boolean }) {
  const s = m.shots!, n = s.files.length;
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const vids = useRef<Record<number, HTMLVideoElement | null>>({});
  // Every slide, screenshot or video, stays at the front for 5.6 s; a video plays from the start for that long.
  // The ring only turns while this project is the one on screen, so a visitor always arrives at the first slide.
  useEffect(() => {
    if (RM || !on || held || zoom !== null || n < 2) return;
    const id = window.setInterval(() => setAt(a => (a + 1) % n), 5600);
    return () => clearInterval(id);
  }, [on, held, zoom, n, at]);
  // Leaving the project winds the ring back to the start for the next visit.
  useEffect(() => {
    if (!on) return;
    return () => setAt(0);
  }, [on]);
  // Only the front video plays, and only while this project is on screen; the others rest on their first frame.
  // Playback starts a moment after arrival, so decoding doesn't land on the same frames as the camera's flight.
  useEffect(() => {
    const play = window.setTimeout(() => {
      const v = vids.current[at];
      if (v && on && zoom === null && !RM) void v.play().catch(() => {});
    }, on ? 400 : 0);
    for (const [k, v] of Object.entries(vids.current)) {
      if (!v || (+k === at && on && zoom === null)) continue;
      v.pause();
      if (+k !== at) v.currentTime = 0;
    }
    return () => clearTimeout(play);
  }, [at, on, zoom]);
  const go = (d: number) => setAt(a => (a + d + n) % n);
  // offset from the front, wrapped so the ring has a left and a right side
  const off = (i: number) => { let o = (i - at + n) % n; if (o > n / 2) o -= n; return o; };
  const style = s.aspect ? ({ '--ar': s.aspect } as React.CSSProperties) : undefined;
  return (
    <div className={`vf ${s.kind}${near ? '' : ' asleep'}`} style={style} role="group" aria-label={`${m.title} screenshots`} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      {s.files.map((f, i) => {
        const o = off(i);
        return (
          <button type="button" key={f} className="slide" data-o={Math.max(-3, Math.min(3, o))} tabIndex={o === 0 ? 0 : -1}
            onClick={() => (o === 0 ? setZoom(i) : go(o))}
            aria-label={o === 0 ? `Enlarge: ${altOf(s.project, f) || m.title}` : 'Show this screenshot'}>
            <span className="ph">
              {isVideo(f)
                ? <video ref={el => { vids.current[i] = el; }} src={shotUrl(s.project, f)} poster={shotUrl(s.project, f.replace('.mp4', '.jpg'))}
                    // every clip downloads during the intro, so nothing is fetched when a project arrives
                    muted loop playsInline preload="none" aria-hidden="true"
                    onLoadedMetadata={e => s.kind === 'wide' && fitSlide(e.currentTarget, e.currentTarget.videoWidth, e.currentTarget.videoHeight)} />
                : <img src={shotUrl(s.project, f)} alt={altOf(s.project, f)} loading="lazy" decoding="async"
                    onLoad={e => s.kind === 'wide' && fitSlide(e.currentTarget, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} />}
              {/* the phone's body only on the front screen: the side ones never tilt, and every plate is a 3D layer to composite */}
              {o === 0 && EDGE.map(k => <i key={k} style={{ '--k': k } as React.CSSProperties} aria-hidden="true" />)}
            </span>
          </button>
        );
      })}
      {s.captions?.[at] && <span className="vf-cap">{s.captions[at]}</span>}
      {n > 1 && <span className="vf-count" aria-live="polite">{at + 1} / {n}</span>}
      {zoom !== null && (
        <ZoomView files={s.files} index={zoom} title={m.title} isVideo={isVideo} captions={s.captions}
          src={f => shotUrl(s.project, f)} alt={f => altOf(s.project, f)} onClose={() => setZoom(null)}
          onNav={d => { const k = (zoom + d + n) % n; setZoom(k); setAt(k); }} />
      )}
    </div>
  );
}

/** One project, laid out like the intro: text straight on the sky on one side, the screenshots on the other. */
function Card({ m, no, on, near }: { m: Mission; no: number; on: boolean; near: boolean }) {
  return (
    <article className="proj">
      {m.shots && <Viewfinder m={m} on={on} near={near} />}
      <div className="p-text">
        <p className="eyebrow">{String(no).padStart(2, '0')} · {m.meta}</p>
        <h2>{m.title}</h2>
        <p className="lede">{m.one.split('**').map((t, k) => (k % 2 ? <em key={k}>{t}</em> : t))}</p>
        {m.points && <ul className="pts">{m.points.map(p => <li key={p}>{p.split('**').map((t, k) => (k % 2 ? <b key={k}>{t}</b> : t))}</li>)}</ul>}
        {m.status && <span className="status">{m.status}</span>}
        {(m.tiles.length > 0 || m.growth) && <dl className="facts">
          {m.tiles.map(([v, l], i) => (
            <div key={l}>
              <dt>{l}</dt><dd>{v}</dd>
              {/* with a chart in the row, the date sits on the same line as the chart's dates */}
              {i === 0 && m.growth && m.asOf && <span className="f-note">{m.asOf}</span>}
            </div>
          ))}
          {m.growth && <Growth points={m.growth.points} title={m.growth.title} on={on} />}
        </dl>}
        {m.asOf && !m.growth && <p className="asof">{m.asOf}</p>}
        {m.tracks && (
          <ol className="tracks" aria-label="Selected tracks">
            {m.tracks.map(id => {
              const t = TRACK_BY_ID[id];
              return <li key={id}><span className="t">{t.name}</span><span className="g">{t.track!.genre} · {t.track!.length}</span></li>;
            })}
          </ol>
        )}
        {/* a long stack splits into two even rows instead of leaving one chip alone on the second */}
        {m.stack && (m.stack.length > 6
          ? <div className="stack-rows">{[m.stack.slice(0, Math.ceil(m.stack.length / 2)), m.stack.slice(Math.ceil(m.stack.length / 2))].map(row => (
              <div className="stack" key={row[0]}>{row.map(s => <span key={s}>{s}</span>)}</div>
            ))}</div>
          : <div className="stack">{m.stack.map(s => <span key={s}>{s}</span>)}</div>)}
        {m.links.length > 0 && (
          <div className="links">
            {m.links.map(([l, url]) => <a key={url} href={url} target="_blank" rel="noopener">{l} <Arrow dir="ne" /></a>)}
          </div>
        )}
        {/* on its own row, fading in a second after the project arrives on screen */}
        {m.caseId && (
          <div className={`links more${on ? ' on' : ''}`}>
            <button type="button" className="cta" onClick={() => actions.openCase(m.caseId!)}>How I built it <Arrow dir="right" /></button>
          </div>
        )}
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
    // the same test drives the front screen's hover growth (CSS: .vf[data-near])
    vf.toggleAttribute('data-near', inside);
    for (const img of vf.querySelectorAll<HTMLElement>('.ph')) {
      const r = img.getBoundingClientRect();
      img.style.setProperty('--tx', inside ? clamp((x - (r.left + r.width / 2)) / 450).toFixed(3) : '0');
      img.style.setProperty('--ty', inside ? clamp((y - (r.top + r.height / 2)) / 450).toFixed(3) : '0');
    }
  }
}

const ARROW = { down: 'M8 2v11M3 8.5 8 13.5l5-5', se: 'M4 4l8 8M12 5v7H5', right: 'M2 8h11M8.5 3l5 5-5 5', ne: 'M4 12l8-8M5 4h7v7' };

/** A drawn arrow, so it can be bolder than the font's glyph and sits on the text's centre line. */
/** The page's closing call to action: the email address itself, with a copy button for webmail users.
 *  The other links (GitHub, LinkedIn, résumé) live in the corner, so they are not repeated here. */
function MailLine({ email }: { email: string }) {
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('');
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(''), 1800);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = () => navigator.clipboard?.writeText(email).then(() => setCopied('ok'), () => setCopied('fail')) ?? setCopied('fail');
  return (
    <p className="mail-line">
      <a href={`mailto:${email}`}>{email}</a>
      <button type="button" onClick={copy} aria-live="polite">{copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Select to copy' : 'Copy'}</button>
    </p>
  );
}

function Arrow({ dir }: { dir: 'down' | 'se' | 'right' | 'ne' }) {
  return (
    <svg className={`arw ${dir}`} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path d={ARROW[dir]} />
    </svg>
  );
}

const RAIL: [id: string, no: string, label: string][] = [
  ['log-intro', '00', 'Intro'],
  ...MISSIONS.map((m, i): [string, string, string] => [`log-${m.id}`, String(i + 1).padStart(2, '0'), m.title]),
  ['log-exp', String(MISSIONS.length + 1).padStart(2, '0'), 'Experience'],
  ['log-rest', String(MISSIONS.length + 2).padStart(2, '0'), 'More projects'],
  ['log-time', String(MISSIONS.length + 3).padStart(2, '0'), 'Timeline'],
  ['log-end', '∗', MAP_ENABLED ? 'Map' : 'Contact'],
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
    if (!el || view !== 'log' || !MAP_ENABLED) return;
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

  // where the visitor is, as a project index: the intro counts as just before the first, the rest and the end as after the last
  const activeNo = active === 'log-intro' ? -1 : (MISSIONS.findIndex(m => `log-${m.id}` === active) + 1 || MISSIONS.length + 1) - 1;
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  const introDelay = (i: number) => ({ animationDelay: `${MS(T.logIntro * 1000 + i * 140)}ms` });

  return (
    <div className="log" ref={box} inert={view !== 'log'} aria-hidden={view !== 'log'}>
      <div className="log-veil" aria-hidden="true" />
      <nav className="log-reach rise" style={introDelay(4)} aria-label="Contact">
        {PROFILE.email && <a href={`mailto:${PROFILE.email}`}>Email</a>}
        <a href={PROFILE.github.url} target="_blank" rel="noopener">GitHub <Arrow dir="ne" /></a>
        {PROFILE.linkedin && <a href={PROFILE.linkedin} target="_blank" rel="noopener">LinkedIn <Arrow dir="ne" /></a>}
        {PROFILE.resumeUrl && <a href={PROFILE.resumeUrl} target="_blank" rel="noopener">Résumé <Arrow dir="ne" /></a>}
      </nav>
      {MAP_ENABLED && <button type="button" className="log-skip rise" style={introDelay(5)} onClick={enterMap}>Skip to the map <Arrow dir="se" /></button>}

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
          <p className="eyebrow rise" style={introDelay(0)}>Cosmic Syntax</p>
          <h1 className="rise" style={introDelay(1)}>Junsang Yoon,<br /><em>software engineer.</em></h1>
          <p className="lede rise" style={introDelay(2)}>Building products from idea to launch.</p>
          <p className="begin rise" style={introDelay(3)}>
            <button type="button" onClick={() => go(`log-${MISSIONS[0].id}`)}>See projects <Arrow dir="down" /></button>
          </p>
        </div>
      </section>

      {MISSIONS.map((m, i) => (
        <section key={m.id} id={`log-${m.id}`} className={m.side === 'r' ? 'r' : undefined} data-focus={m.focus}>
          <Card m={m} no={i + 1} on={active === `log-${m.id}`} near={Math.abs(i - activeNo) <= 1} />
        </section>
      ))}

      {/* paid work, laid out like a project: text on the sky, no screenshots */}
      <section id="log-exp" className="c" data-focus="rest">
        <div className="exp">
          <h2>Experience</h2>
          {EXPERIENCE.map(j => (
            <article className="p-text job" key={j.company}>
              <p className="eyebrow">{j.period}</p>
              <h3>{j.company} <span>· {j.where}</span></h3>
              <p className="lede">{j.role}</p>
              <p className="about">{j.about}</p>
              <ul className="pts">{j.points.map(p => <li key={p}>{p.split('**').map((t, k) => (k % 2 ? <b key={k}>{t}</b> : t))}</li>)}</ul>
              <div className="stack">{j.stack.map(s => <span key={s}>{s}</span>)}</div>
              {j.links?.length ? <div className="links">{j.links.map(([l, url]) => <a key={url} href={url} target="_blank" rel="noopener">{l} <Arrow dir="ne" /></a>)}</div> : null}
            </article>
          ))}
        </div>
      </section>

      <section id="log-rest" className="c" data-focus="rest">
        <div className="rest chart">
          <h2>More projects</h2>
          <div className="grid">
            {REST_IDS.map(id => {
              const p = BYID[id];
              return (
                <article className="mini" key={id}>
                  <div className="top"><span>{CATS[p.cat].label}</span></div>
                  <b>{p.name}</b><p>{p.one}</p>
                  <span className={`st${p.status === 'live' ? ' live' : ''}`}>{p.statusText}</span>
                  <div className="stack">{p.stack.map(s => <span key={s}>{s}</span>)}</div>
                </article>
              );
            })}
            <article className="mini">
              <div className="top"><span>Lab · Web · Mobile</span><span>+{REST_MORE}</span></div>
              <b>Prototypes and lab work</b>
              <p>A chart-pattern trading bot, an L-system tree generator, music theory lessons, and more.</p>
              {MAP_ENABLED && <span className="st">On the map</span>}
            </article>
          </div>
        </div>
      </section>

      {/* every project on one sheet, by the months it was worked on */}
      <section id="log-time" className="c" data-focus="rest">
        <div className="rest chart">
          <h2>Timeline</h2>
          <p>Every project by the months I worked on it.</p>
          <Timeline />
        </div>
      </section>

      <section id="log-end" className="log-end" data-focus="map">
        <p className="eyebrow">Contact</p>
        <h2>Looking for a team <em>to build with.</em></h2>
        <p>B.S. in Computer Science at UC Irvine, graduating December 2026.</p>
        {PROFILE.email && <MailLine email={PROFILE.email} />}
        {MAP_ENABLED && (
          <>
            <div className="pull" style={{ '--pull': `${Math.round(pull * 100)}%` } as React.CSSProperties}>
              <span>{pull > 0 ? 'Opening the map…' : 'Keep scrolling'}</span>
              <span className="meter"><i /></span>
            </div>
            <button type="button" className="enter" onClick={enterMap}>Open the map <span aria-hidden="true">→</span></button>
          </>
        )}
        <p className="log-foot">© 2026 Cosmic Syntax by Junsang Yoon</p>
      </section>
    </div>
  );
}
