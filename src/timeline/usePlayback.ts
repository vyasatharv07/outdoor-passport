import { useCallback, useEffect, useRef, useState } from 'react';
import { clampFilmTime, FILM_DURATION } from './routeTimeline';

/** Preview clock only. A future encoder will call the same evaluator at n / fps. */
export function usePlayback() {
  const [time, setTime] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const latestTime = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const assign = useCallback((value: number | null) => { latestTime.current = value; setTime(value); }, []);
  const pause = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setPlaying(false);
  }, []);
  const seek = useCallback((value: number) => { pause(); assign(clampFilmTime(value)); }, [assign, pause]);
  const showFullRoute = useCallback(() => { pause(); assign(null); }, [assign, pause]);
  const play = useCallback(() => {
    if (latestTime.current === null || latestTime.current >= FILM_DURATION) assign(0);
    setPlaying(true);
  }, [assign]);

  useEffect(() => {
    if (!playing) return;
    let start: number | null = null;
    const startTime = latestTime.current ?? 0;
    const tick = (timestamp: number) => {
      start ??= timestamp;
      const next = clampFilmTime(startTime + (timestamp - start) / 1000 * speed);
      assign(next);
      if (next >= FILM_DURATION) { frame.current = null; setPlaying(false); }
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => { if (frame.current !== null) cancelAnimationFrame(frame.current); frame.current = null; };
  }, [playing, speed, assign]);

  useEffect(() => {
    const hide = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, [pause]);

  return { time, playing, speed, setSpeed, play, pause, seek, showFullRoute };
}
