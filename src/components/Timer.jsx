import { useEffect, useRef } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import {
  METHODS,
  completeBrew,
  formatTime,
  pauseTimer,
  playChime,
  resetTimer,
  startTimer,
  tick,
  unlockAudio,
} from '../app/store.js';

const SIZE = 300;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS;

const STATUS_TEXT = {
  idle: 'Ready',
  running: 'Brewing',
  paused: 'Paused',
  done: 'Done – enjoy your cup',
};

export default function Timer() {
  const dispatch = useDispatch();
  const { activeMethodId, status, remaining, runId, soundOn } = useSelector((s) => s.brew);
  const method = METHODS.find((m) => m.id === activeMethodId);

  const soundRef = useRef(soundOn);
  const remainingRef = useRef(remaining);
  soundRef.current = soundOn;
  remainingRef.current = remaining;

  /* Countdown: derive remaining time from a wall-clock end time so it never drifts. */
  useEffect(() => {
    if (status !== 'running' || !method) return undefined;
    const endAt = Date.now() + remainingRef.current * 1000;

    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      if (left !== remainingRef.current) dispatch(tick(left));
      if (left <= 0) {
        clearInterval(id);
        dispatch(completeBrew(method.id));
        if (soundRef.current) playChime();
      }
    }, 200);

    return () => clearInterval(id);
  }, [status, runId, method, dispatch]);

  /* Leaving the page pauses the brew (the countdown lives in this component). */
  useEffect(() => () => dispatch(pauseTimer()), [dispatch]);

  /* Show the countdown in the browser tab */
  useEffect(() => {
    document.title =
      status === 'running' && method ? `${formatTime(remaining)} · ${method.name}` : 'Coffee Brew Timer';
    return () => {
      document.title = 'Coffee Brew Timer';
    };
  }, [status, remaining, method]);

  const total = method?.duration ?? 1;
  const progress = method ? remaining / total : 0;
  const offset = CIRC * (1 - progress);

  return (
    <section className="timer" aria-label="Brew timer">
      <header className="timer-head">
        <h2>{method ? method.name : 'No method selected'}</h2>
        <p>{method ? `Ratio ${method.ratio} · ${formatTime(method.duration)}` : 'Pick a method to start the clock.'}</p>
      </header>

      <div className="ring" style={{ width: SIZE, maxWidth: '100%' }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${Math.round(progress * 100)}% of brew time remaining`}>
          <circle className="ring-track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} strokeWidth={STROKE} fill="none" />
          <circle
            className={`ring-progress ${status === 'done' ? 'ring-done' : ''}`}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={method ? offset : CIRC}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </svg>
        <div className="ring-center" role="timer">
          <span className="time">{formatTime(method ? remaining : 0)}</span>
          <span className="time-status">{method ? STATUS_TEXT[status] : 'Waiting'}</span>
        </div>
      </div>

      <div className="controls">
        {status === 'running' ? (
          <button type="button" className="btn btn-primary" onClick={() => dispatch(pauseTimer())}>
            <Pause size={18} /> Pause
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!method}
            onClick={() => {
              unlockAudio();
              dispatch(startTimer());
            }}
          >
            <Play size={18} /> {status === 'paused' ? 'Resume' : status === 'done' ? 'Brew again' : 'Start'}
          </button>
        )}
        <button type="button" className="btn btn-ghost" disabled={!method} onClick={() => dispatch(resetTimer())}>
          <RotateCcw size={18} /> Reset
        </button>
      </div>
    </section>
  );
}
