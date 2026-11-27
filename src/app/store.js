import { configureStore, createSlice, nanoid } from '@reduxjs/toolkit';

/* ---------- Constants ---------- */

export const METHODS = [
  { id: 'espresso', name: 'Espresso', duration: 30, ratio: '1:2', ratioValue: 2, note: 'Short, concentrated shot' },
  { id: 'french-press', name: 'French Press', duration: 240, ratio: '1:15', ratioValue: 15, note: 'Full immersion, rich body' },
  { id: 'aeropress', name: 'AeroPress', duration: 120, ratio: '1:14', ratioValue: 14, note: 'Clean cup, quick plunge' },
];

export const THEMES = {
  light: {
    label: 'Light',
    colorScheme: 'light',
    vars: {
      '--bg': '#E8EDE9',
      '--surface': '#F7F9F6',
      '--surface-2': '#DDE5DF',
      '--ink': '#16211D',
      '--muted': '#55645D',
      '--line': '#C5D0C9',
      '--accent': '#1B6A55',
      '--accent-ink': '#F7F9F6',
      '--track': '#D2DCD5',
      '--danger': '#A9402B',
    },
  },
  dark: {
    label: 'Dark',
    colorScheme: 'dark',
    vars: {
      '--bg': '#120E0C',
      '--surface': '#1D1714',
      '--surface-2': '#2A211C',
      '--ink': '#F1E7DA',
      '--muted': '#A39080',
      '--line': '#3A2F28',
      '--accent': '#E3A857',
      '--accent-ink': '#1A1109',
      '--track': '#33281F',
      '--danger': '#E58467',
    },
  },
};

export const formatTime = (totalSeconds) => {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export const applyTheme = (name) => {
  const theme = THEMES[name] ?? THEMES.dark;
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([k, v]) => root.style.setProperty(k, v));
  root.style.colorScheme = theme.colorScheme;
  root.dataset.theme = name;
};

/* ---------- Web Audio chime ---------- */

let audioCtx = null;

const getCtx = () => {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  return audioCtx;
};

/** Call from a user gesture (e.g. pressing Start) so browsers allow sound later. */
export const unlockAudio = () => {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
};

/** Soft three-note bell: C6 – E6 – G6, each with a long exponential decay. */
export const playChime = () => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const now = ctx.currentTime;
  [1046.5, 1318.5, 1568.0].forEach((freq, i) => {
    const start = now + i * 0.28;
    [1, 2.01].forEach((mult, partial) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      const peak = partial === 0 ? 0.22 : 0.06;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.7);
    });
  });
};

/* ---------- localStorage ---------- */

const KEYS = {
  history: 'coffee_history',
  theme: 'coffee_theme',
  sound: 'coffee_sound',
  barista: 'coffee_barista',
};

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable or full – ignore */
  }
};

const loadHistory = () => {
  const data = read(KEYS.history, []);
  return Array.isArray(data) ? data : [];
};

/* ---------- Slice ---------- */

const findMethod = (id) => METHODS.find((m) => m.id === id);
const savedTheme = read(KEYS.theme, 'dark');

const initialState = {
  theme: THEMES[savedTheme] ? savedTheme : 'dark',
  soundOn: read(KEYS.sound, true) !== false,
  baristaName: String(read(KEYS.barista, 'Barista')),
  activeMethodId: null,
  status: 'idle', // idle | running | paused | done
  remaining: 0,
  runId: 0, // bumps whenever a (re)start should recompute the end time
  history: loadHistory(),
};

const brewSlice = createSlice({
  name: 'brew',
  initialState,
  reducers: {
    selectMethod(state, { payload: id }) {
      const method = findMethod(id);
      if (!method) return;
      state.activeMethodId = id;
      state.remaining = method.duration;
      state.status = 'running';
      state.runId += 1;
    },
    startTimer(state) {
      const method = findMethod(state.activeMethodId);
      if (!method || state.status === 'running') return;
      if (state.status === 'done' || state.remaining <= 0) state.remaining = method.duration;
      state.status = 'running';
      state.runId += 1;
    },
    pauseTimer(state) {
      if (state.status === 'running') state.status = 'paused';
    },
    resetTimer(state) {
      const method = findMethod(state.activeMethodId);
      if (!method) return;
      state.remaining = method.duration;
      state.status = 'idle';
      state.runId += 1;
    },
    tick(state, { payload }) {
      if (state.status === 'running') state.remaining = payload;
    },
    completeBrew: {
      reducer(state, { payload }) {
        state.status = 'done';
        state.remaining = 0;
        state.history.unshift(payload);
      },
      prepare(methodId) {
        const m = findMethod(methodId);
        return {
          payload: {
            id: nanoid(),
            methodId: m.id,
            name: m.name,
            duration: m.duration,
            ratio: m.ratio,
            completedAt: new Date().toISOString(),
          },
        };
      },
    },
    deleteBrew(state, { payload: id }) {
      state.history = state.history.filter((b) => b.id !== id);
    },
    clearHistory(state) {
      state.history = [];
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    toggleSound(state) {
      state.soundOn = !state.soundOn;
    },
    setBaristaName(state, { payload }) {
      state.baristaName = payload;
    },
  },
});

export const {
  selectMethod,
  startTimer,
  pauseTimer,
  resetTimer,
  tick,
  completeBrew,
  deleteBrew,
  clearHistory,
  toggleTheme,
  toggleSound,
  setBaristaName,
} = brewSlice.actions;

export const store = configureStore({ reducer: { brew: brewSlice.reducer } });

/* Persist relevant slices whenever they change */
let prev = store.getState().brew;
store.subscribe(() => {
  const cur = store.getState().brew;
  if (cur.history !== prev.history) write(KEYS.history, cur.history);
  if (cur.theme !== prev.theme) write(KEYS.theme, cur.theme);
  if (cur.soundOn !== prev.soundOn) write(KEYS.sound, cur.soundOn);
  if (cur.baristaName !== prev.baristaName) write(KEYS.barista, cur.baristaName);
  prev = cur;
});
