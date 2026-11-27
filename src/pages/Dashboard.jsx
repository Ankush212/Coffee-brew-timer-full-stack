import { useSelector } from 'react-redux';
import { METHODS } from '../app/store.js';
import BrewCard from '../components/BrewCard.jsx';
import Timer from '../components/Timer.jsx';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Up late';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const { baristaName, history } = useSelector((s) => s.brew);
  const name = baristaName.trim();

  return (
    <div className="page">
      <section className="welcome">
        <div>
          <h2>
            {greeting()}
            {name ? `, ${name}` : ''}.
          </h2>
          <p>Choose a method below and the timer starts right away.</p>
        </div>
        <dl className="total">
          <dt>Total brews</dt>
          <dd>{history.length}</dd>
        </dl>
      </section>

      <div className="dash-grid">
        <Timer />
        <section aria-label="Brew methods">
          <h3 className="section-title">Brew methods</h3>
          <div className="cards">
            {METHODS.map((m) => (
              <BrewCard key={m.id} method={m} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
