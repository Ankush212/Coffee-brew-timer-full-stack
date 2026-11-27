import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { clearHistory, deleteBrew, formatTime } from '../app/store.js';

const fmtDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function History() {
  const dispatch = useDispatch();
  const history = useSelector((s) => s.brew.history);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Brew history</h2>
          <p>
            {history.length === 0
              ? 'Finished brews are saved here.'
              : `${history.length} ${history.length === 1 ? 'brew' : 'brews'} logged on this device.`}
          </p>
        </div>

        {history.length > 0 &&
          (confirming ? (
            <div className="confirm">
              <span>Delete all {history.length} entries?</span>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  dispatch(clearHistory());
                  setConfirming(false);
                }}
              >
                Yes, clear all
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => setConfirming(true)}>
              <Trash2 size={16} /> Clear all
            </button>
          ))}
      </div>

      {history.length === 0 ? (
        <div className="empty">
          <Coffee size={32} aria-hidden="true" />
          <p>No brews yet. Finish a countdown and it will show up here.</p>
          <Link to="/dashboard" className="btn btn-primary">
            Start a brew
          </Link>
        </div>
      ) : (
        <ul className="log">
          {history.map((b) => (
            <li key={b.id} className="log-item">
              <span className="log-icon" aria-hidden="true">
                <Coffee size={18} />
              </span>
              <div className="log-main">
                <strong>{b.name}</strong>
                <span>{fmtDate(b.completedAt)}</span>
              </div>
              <div className="log-meta">
                <span>{formatTime(b.duration)}</span>
                <span>Ratio {b.ratio}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Delete ${b.name} brew from ${fmtDate(b.completedAt)}`}
                onClick={() => dispatch(deleteBrew(b.id))}
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
