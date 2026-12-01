import { useCallback, useState } from 'react';
import App from './App';
import { Loader } from './ui/Loader';

/**
 * The loading screen runs first. Once the carousel media is in, the site mounts underneath it (that first frame, which sets
 * up the 3D scene, is the heaviest), and only then does the loading screen fade away to reveal an intro already running.
 */
export default function Boot() {
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);
  const done = useCallback(() => setReady(true), []);
  const leave = useCallback(() => setGone(true), []);
  return (
    <>
      {ready && <App />}
      {!gone && <Loader onDone={done} onGone={leave} />}
    </>
  );
}
