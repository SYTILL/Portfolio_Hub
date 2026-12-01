import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Seeking writes to the <video> element passed in as a prop, which the hooks lint rule forbids inside the component itself.
const seekTo = (v: HTMLVideoElement, t: number) => { v.currentTime = Math.max(0, Math.min(v.duration || 0, t)); };
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

/** Play / pause, a scrubbable progress line and the time, laid over the bottom of an enlarged video. */
function VideoBar({ video }: { video: HTMLVideoElement }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const on = () => tick(t => t + 1);
    const evs = ['timeupdate', 'play', 'pause', 'loadedmetadata'];
    for (const e of evs) video.addEventListener(e, on);
    return () => { for (const e of evs) video.removeEventListener(e, on); };
  }, [video]);
  const dur = video.duration || 0, t = video.currentTime;
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dur || (e.type === 'pointermove' && e.buttons !== 1)) return;
    const r = e.currentTarget.getBoundingClientRect();
    seekTo(video, Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur);
  };
  return (
    <div className="zb" onClick={e => e.stopPropagation()}>
      <button type="button" onClick={() => (video.paused ? void video.play() : video.pause())} aria-label={video.paused ? 'Play' : 'Pause'}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          {video.paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
        </svg>
      </button>
      <div className="zb-track" role="slider" tabIndex={0} aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(t)}
        onPointerDown={seek} onPointerMove={seek}
        onKeyDown={e => { if (e.key === 'ArrowRight') seekTo(video, t + 5); if (e.key === 'ArrowLeft') seekTo(video, t - 5); }}>
        <i style={{ width: `${dur ? (t / dur) * 100 : 0}%` }} />
        <b style={{ left: `${dur ? (t / dur) * 100 : 0}%` }} />
      </div>
      <span className="zb-time">{mmss(t)} / {mmss(dur)}</span>
    </div>
  );
}

/**
 * A screenshot or clip shown large over the page, with arrows on either side to step through the set (also ← / →).
 * A click on the backdrop or Escape closes it. Videos get a play bar over their bottom edge.
 */
export function ZoomView({ files, index, src, alt, isVideo, onNav, onClose, title, captions }: {
  files: string[]; index: number; captions?: string[]; src: (f: string) => string; alt: (f: string) => string; isVideo: (f: string) => boolean;
  onNav: (d: number) => void; onClose: () => void; title: string;
}) {
  const f = files[index];
  // The frame is sized for the widest shot in the set, so the arrows beside it stay put while stepping through.
  const [widest, setWidest] = useState(0);
  const srcOf = useRef(src);
  const videoFile = useRef(isVideo);
  useEffect(() => {
    const src = srcOf.current, isVideo = videoFile.current;
    let alive = true;
    const keep = (w: number, h: number) => { if (alive && w && h) setWidest(a => Math.max(a, w / h)); };
    for (const file of files) {
      if (isVideo(file)) {
        const v = document.createElement('video');
        v.preload = 'metadata';
        v.onloadedmetadata = () => keep(v.videoWidth, v.videoHeight);
        v.src = src(file);
      } else {
        const im = new Image();
        im.onload = () => keep(im.naturalWidth, im.naturalHeight);
        im.src = src(file);
      }
    }
    return () => { alive = false; };
  }, [files]);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const nav = useRef(onNav);
  const close = useRef(onClose);
  useEffect(() => { nav.current = onNav; close.current = onClose; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      else if (e.key === 'ArrowRight') nav.current(1);
      else if (e.key === 'ArrowLeft') nav.current(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const many = files.length > 1;
  return createPortal(
    <div className="lightbox vf-zoom" role="dialog" aria-modal="true" aria-label={alt(f) || title} onClick={onClose}>
      <div className="zrow">
      {many && <button type="button" className="zn prev" onClick={e => { e.stopPropagation(); onNav(-1); }} aria-label="Previous"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg></button>}
      <div className="zm" style={widest ? ({ '--zar': widest } as React.CSSProperties) : undefined} onClick={e => e.stopPropagation()}>
        {/* the shot and its play bar share a box the size of the shot, centred in the fixed frame */}
        <span className="zshot">
          {isVideo(f)
            ? <video key={f} ref={setVideo} src={src(f)} autoPlay muted loop playsInline />
            : <img key={f} src={src(f)} alt={alt(f)} />}
          {isVideo(f) && video && <VideoBar video={video} />}
        </span>
      </div>
      {many && <button type="button" className="zn next" onClick={e => { e.stopPropagation(); onNav(1); }} aria-label="Next"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg></button>}
      </div>
      {(many || captions?.[index]) && <span className="zc">{captions?.[index] && <b>{captions[index]}</b>}{many && `${index + 1} / ${files.length}`}</span>}
    </div>,
    // into the app root rather than <body>: the colour variables (gold, lines) are defined on .cs
    document.querySelector('.cs') ?? document.body,
  );
}
