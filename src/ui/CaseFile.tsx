import { useEffect, useRef } from 'react';
import { MS } from '../config';
import { BYID } from '../data/projects';
import { REDUCED_MOTION } from '../lib/storage';
import { actions, useAppState } from '../state';
import { starTile } from './panelStars';

/**
 * "How I built it": the panel over the page with only what the project's section doesn't already show:
 * who did what and when, a few build details, the hardest problems, and any result not on the page.
 */
export function CaseFile() {
  const caseId = useAppState(s => s.caseId);
  const panel = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const p = caseId ? BYID[caseId] : null, c = p?.case;

  useEffect(() => {
    if (!caseId) return;
    opener.current = document.activeElement;
    closeBtn.current?.focus({ preventScroll: true });
    if (panel.current) {
      panel.current.style.setProperty('--p-stars', starTile(7777, 340));
      panel.current.style.setProperty('--p-tile', '340px');
      panel.current.scrollTop = 0;
      if (!REDUCED_MOTION) panel.current.animate([{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: MS(320), easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') actions.closeCase(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [caseId]);

  if (!p || !c) return null;
  return (
    <div className="case-scrim" onClick={e => { if (e.target === e.currentTarget) actions.closeCase(); }}>
      <article className="case" ref={panel} role="dialog" aria-modal="true" aria-labelledby="case-title">
        <header className="case-head">
          <p className="case-kicker">How I built it</p>
          <button type="button" className="case-x" ref={closeBtn} onClick={() => actions.closeCase()} aria-label="Close">✕</button>
        </header>
        <div className="case-body">
          <div className="case-title">
            <h2 id="case-title">{p.name}</h2>
            <p className="case-meta"><span>{c.role}</span><span>{c.period}</span></p>
          </div>
          {c.built?.length ? <section className="case-sec"><h3>Built</h3><ul className="d-pts">{c.built.map(b => <li key={b}>{b}</li>)}</ul></section> : null}
          {c.hard?.length ? <section className="case-sec">
            <h3>Hard problems</h3>
            {c.hard.map(h => <div className="hard" key={h.title}><h4>{h.title}</h4><p>{h.body}</p></div>)}
          </section> : null}
          {c.learned ? <section className="case-sec"><h3>What I learned</h3><div className="hard"><p>{c.learned}</p></div></section> : null}
          {c.result?.length ? <section className="case-sec"><h3>Result</h3><ul className="d-pts">{c.result.map(r => <li key={r}>{r}</li>)}</ul></section> : null}
        </div>
      </article>
    </div>
  );
}
