import { Coffee, Moon, Sun, User, Volume2, VolumeX } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setBaristaName, toggleSound, toggleTheme, unlockAudio } from '../app/store.js';

export default function Header() {
  const dispatch = useDispatch();
  const { status, soundOn, theme, baristaName } = useSelector((s) => s.brew);
  const brewing = status === 'running';

  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Coffee size={20} />
        </span>
        <h1>Coffee Brew Timer</h1>
        <span className={`badge ${brewing ? 'badge-on' : ''}`} role="status">
          <span className="badge-dot" aria-hidden="true" />
          {brewing ? 'Brewing' : 'Idle'}
        </span>
      </div>

      <div className="header-tools">
        <button
          type="button"
          className="tool"
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          onClick={() => {
            if (!soundOn) unlockAudio();
            dispatch(toggleSound());
          }}
        >
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          <span className="tool-label">{soundOn ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <button
          type="button"
          className="tool"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => dispatch(toggleTheme())}
        >
          {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          <span className="tool-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>

        <label className="barista">
          <User size={16} aria-hidden="true" />
          <span className="sr-only">Barista name</span>
          <input
            value={baristaName}
            maxLength={20}
            placeholder="Your name"
            onChange={(e) => dispatch(setBaristaName(e.target.value))}
          />
        </label>
      </div>
    </header>
  );
}
