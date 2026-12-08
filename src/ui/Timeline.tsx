import { APPS, CATS, MON, byStart, ym, type Project } from '../data/projects';
import { useEffect, useRef, useState } from 'react';
import { MISSIONS } from '../data/missions';

/**
 * Every project on one sheet: a row each, in start order, with a bar over the months it was worked on.
 * Bars run from `start` to `end`; work still going runs to this month and fades out to the right,
 * and work without an end fills its start month. Featured projects are gold. The last row is school, from returning to UC Irvine to graduation.
 */
const FEATURED = new Set(MISSIONS.map(m => m.id));
// UC Irvine runs on quarters, with summers off: Winter Jan–Mar, Spring Apr–Jun, Fall Oct–Dec (from returning in 2025 to graduating).
const QUARTERS: [name: string, start: string, end: string][] = [2025, 2026].flatMap(y => [
  [`Winter ${y}`, `${y}-01`, `${y}-03`], [`Spring ${y}`, `${y}-04`, `${y}-06`], [`Fall ${y}`, `${y}-10`, `${y}-12`],
] as [string, string, string][]);
const SCHOOL = { start: QUARTERS[0][1], end: QUARTERS[QUARTERS.length - 1][2] };
const idx = (s: string) => +s.slice(0, 4) * 12 + +s.slice(5) - 1;
const now = new Date();
const NOW = now.getFullYear() * 12 + now.getMonth();
const ROWS = [...APPS].sort(byStart);
const FIRST = Math.min(idx(SCHOOL.start), ...APPS.map(p => idx(p.start)));
const LAST = Math.max(NOW, idx(SCHOOL.end), ...APPS.map(p => (p.end && p.end !== 'now' ? idx(p.end) : idx(p.start))));
const N = LAST - FIRST + 1;
const MONTHS = Array.from({ length: N }, (_, i) => FIRST + i);
const span = (p: Project) => {
  const a = idx(p.start), b = p.end === 'now' ? LAST : p.end ? idx(p.end) : a;
  return { col: `${a - FIRST + 1} / ${b - FIRST + 2}`, on: p.end === 'now' };
};
const period = (p: Project) =>
  p.end === 'now' ? `${ym(p.start)} – now` : p.end && p.end !== p.start ? `${ym(p.start)} – ${ym(p.end)}` : ym(p.start);

export function Timeline() {
  const grid = { '--n': N } as React.CSSProperties;
  // On a narrow screen the sheet scrolls sideways; start at the recent end, where most of the work is.
  const box = useRef<HTMLDivElement>(null);
  // (a frame later, once the modal is open and the sheet has a width)
  useEffect(() => {
    const id = requestAnimationFrame(() => { if (box.current) box.current.scrollLeft = box.current.scrollWidth; });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <>
    <div className="tl" ref={box} role="table" aria-label="Projects by month">
      <div className="tl-row tl-head" role="row">
        <span className="tl-name" role="columnheader">Project</span>
        <div className="tl-track" style={grid} role="columnheader">
          {MONTHS.map(m => (m % 12 === 0 || m === FIRST) && (
            <span key={m} className="tl-year" style={{ gridColumn: `${m - FIRST + 1} / span ${Math.min(12 - (m % 12), LAST - m + 1)}` }}>
              {Math.floor(m / 12)}
            </span>
          ))}
        </div>
      </div>
      <div className="tl-body">
        <div className="tl-grid" style={grid} aria-hidden="true">
          {MONTHS.map(m => <i key={m} className={m % 12 === 0 ? 'y' : m % 3 === 0 ? 'q' : ''} />)}
          <b className="tl-now" style={{ gridColumn: NOW - FIRST + 1 }}><span>Now</span></b>
        </div>
        {ROWS.map(p => {
          const s = span(p);
          return (
            <div className={`tl-row${FEATURED.has(p.id) ? ' ft' : ''}`} role="row" key={p.id} title={`${p.name} · ${period(p)} · ${p.statusText}`}>
              <span className="tl-name" role="rowheader">{p.name}<small>{CATS[p.cat].label}</small></span>
              <div className="tl-track" style={grid} role="cell" aria-label={period(p)}>
                <i className={`tl-bar${s.on ? ' on' : ''}`} style={{ gridColumn: s.col }} />
              </div>
            </div>
          );
        })}
        <div className="tl-row tl-school" role="row">
          <span className="tl-name" role="rowheader">UC Irvine<small>B.S. CS</small></span>
          <div className="tl-track" style={grid} role="cell" aria-label={`${QUARTERS.length} quarters, ${ym(SCHOOL.start)} – ${ym(SCHOOL.end)}`}>
            {QUARTERS.map(([q, a, b]) => (
              <i key={q} className="tl-bar" title={`UC Irvine · ${q}`} style={{ gridColumn: `${idx(a) - FIRST + 1} / ${idx(b) - FIRST + 2}` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
      <p className="tl-key">
        <span><i className="tl-bar ft" />Featured above</span>
        <span><i className="tl-bar" />Other work</span>
        <span><i className="tl-bar on" />Still going</span>
        <span className="tl-k-school"><i className="tl-bar" />School</span>
        <span className="tl-months">{MON[FIRST % 12]} {Math.floor(FIRST / 12)} – {MON[LAST % 12]} {Math.floor(LAST / 12)}</span>
      </p>
    </>
  );
}

/** The "Timeline" button in the top bar, and the sheet it opens as a modal (Escape, the close button or a click outside closes it). */
export function TimelineButton() {
  const [open, setOpen] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) dlg.current?.showModal(); }, [open]);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>Timeline</button>
      {open && (
        <dialog className="tl-modal chart" ref={dlg} aria-labelledby="tl-title" onClose={() => setOpen(false)}
          onClick={e => { if (e.target === e.currentTarget) dlg.current?.close(); }}>
          <div className="tl-in">
            <div className="tl-top">
              <div>
                <h2 id="tl-title">Timeline</h2>
                <p>Every project by the months I worked on it.</p>
              </div>
              <button type="button" className="tl-close" onClick={() => dlg.current?.close()} aria-label="Close">×</button>
            </div>
            <Timeline />
          </div>
        </dialog>
      )}
    </>
  );
}
