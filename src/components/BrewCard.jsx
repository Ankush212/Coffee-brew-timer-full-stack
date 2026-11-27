import { Beaker, Syringe, Zap } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { formatTime, selectMethod, unlockAudio } from '../app/store.js';

const ICONS = { espresso: Zap, 'french-press': Beaker, aeropress: Syringe };
const DOSE_G = 18;

export default function BrewCard({ method }) {
  const dispatch = useDispatch();
  const { activeMethodId, status } = useSelector((s) => s.brew);
  const active = activeMethodId === method.id;
  const Icon = ICONS[method.id] ?? Zap;
  const water = DOSE_G * method.ratioValue;

  return (
    <button
      type="button"
      className={`card ${active ? 'card-active' : ''}`}
      aria-pressed={active}
      onClick={() => {
        unlockAudio();
        dispatch(selectMethod(method.id));
      }}
    >
      <span className="card-icon" aria-hidden="true">
        <Icon size={22} />
      </span>
      <span className="card-body">
        <span className="card-title">{method.name}</span>
        <span className="card-note">{method.note}</span>
        <span className="card-dose">
          {DOSE_G} g coffee → {water} g water
        </span>
      </span>
      <span className="card-meta">
        <span className="card-time">{formatTime(method.duration)}</span>
        <span className="card-ratio">Ratio {method.ratio}</span>
        {active && status === 'running' && <span className="card-live">Brewing</span>}
      </span>
    </button>
  );
}
