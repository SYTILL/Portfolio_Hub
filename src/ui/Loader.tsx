import { useEffect, useState } from 'react';
import { MISSIONS } from '../data/missions';
import { REDUCED_MOTION as RM } from '../lib/storage';

const shot = (project: string, file: string) => `${import.meta.env.BASE_URL}shots/${project}/${file}`;

/** Every screenshot and clip the project carousels show (and each clip's poster), so none of them loads mid-scroll. */
const MEDIA = MISSIONS.flatMap(m => m.shots
  ? m.shots.files.flatMap(f => f.endsWith('.mp4') ? [shot(m.shots!.project, f), shot(m.shots!.project, f.replace('.mp4', '.jpg'))] : [shot(m.shots!.project, f)])
  : []);

/** Downloads one file into the browser cache, reporting bytes as they arrive. Failures count as done so the site still opens. */
async function pull(url: string, onBytes: (n: number) => void) {
  try {
    const res = await fetch(url);
    const reader = res.body?.getReader();
    if (!reader) { await res.arrayBuffer(); return; }
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      onBytes(value.byteLength);
    }
  } catch { /* the carousel falls back to loading it later */ }
}

/**
 * The first screen: the site's name over a thin gold line that fills as the carousel media download. The site itself
 * (3D map, intro animation) only mounts once everything is in, and this screen stays over it through its first frames.
 * Progress is by bytes where the server reports sizes, otherwise by files.
 */
export function Loader({ onDone, onGone }: { onDone: () => void; onGone: () => void }) {
  const [p, setP] = useState(0);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    let alive = true, files = 0, got = 0, total = 0;
    const report = () => { if (alive) setP(total ? Math.min(1, got / total) : files / MEDIA.length); };
    (async () => {
      // sizes first, so the bar moves by bytes rather than jumping per file
      const sizes = await Promise.all(MEDIA.map(u => fetch(u, { method: 'HEAD' }).then(r => +(r.headers.get('content-length') ?? 0)).catch(() => 0)));
      total = sizes.every(Boolean) ? sizes.reduce((a, b) => a + b, 0) : 0;
      await Promise.all(MEDIA.map(u => pull(u, n => { got += n; report(); }).then(() => { files++; report(); })));
      if (!alive) return;
      setP(1);
      finish();
    })();
    // Mount the site underneath, let its heavy first frames pass, then fade this screen out.
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      onDone();
      window.setTimeout(() => { setLeaving(true); window.setTimeout(onGone, RM ? 0 : 450); }, 350);
    }
    // never hold the site back for long on a slow connection
    const cap = window.setTimeout(() => { if (alive) finish(); }, 15000);
    return () => { alive = false; clearTimeout(cap); };
  }, [onDone, onGone]);
  return (
    <div className={`loader${leaving ? ' out' : ''}`} role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}>
      <p className="ld-name">Cosmic Syntax</p>
      <p className="ld-by">by Junsang Yoon</p>
      <div className="ld-bar"><i style={{ transform: `scaleX(${p})` }} /></div>
      <p className="ld-pct">{Math.round(p * 100)}%</p>
    </div>
  );
}
