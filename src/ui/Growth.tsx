import { useState } from 'react';
import { MON } from '../data/projects';

const W = 140, H = 40, PAD = 3;
const label = (d: string) => `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8)}`;

/**
 * A number with a small trend line beside it, sized to sit in the same row as the other figures: the label above, the
 * latest total in gold, and a thin gold line of the running total to its right. The line draws itself in when the section
 * arrives (`on`); hovering the line shows that week's date and total in place of the label and number.
 * The first and last dates sit under the line, so it reads as a timeline at a glance.
 */
export function Growth({ points, title, on }: { points: [date: string, total: number][]; title: string; on: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const last = points.length - 1, max = points[last][1];
  const x = (i: number) => PAD + (i / last) * (W - PAD * 2);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  const line = points.map(([, v], i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const area = `${line}L${x(last).toFixed(1)} ${H - PAD}L${x(0)} ${H - PAD}Z`;
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last))));
  };
  const at = hover ?? last;
  return (
    <div className={`growth${on ? ' on' : ''}`}>
      <dt>{hover === null ? title : label(points[at][0])}</dt>
      <dd>{points[at][1].toLocaleString('en-US')}</dd>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onPointerMove={pick} onPointerLeave={() => setHover(null)}
        role="img" aria-label={`${title} grew from ${points[0][1]} to ${max.toLocaleString('en-US')} between ${label(points[0][0])} and ${label(points[last][0])}`}>
        <path className="g-area" d={area} />
        <path className="g-line" d={line} pathLength={1} />
        <circle className="g-dot" cx={x(at)} cy={y(points[at][1])} r={2.5} />
      </svg>
      <span className="g-dates" aria-hidden="true"><span>{label(points[0][0])}</span><span>{label(points[last][0])}</span></span>
    </div>
  );
}
