import { History, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/history', label: 'History', Icon: History },
];

/* One component, two layouts: sidebar >= 768px, bottom bar below (see index.css). */
export default function Navigation() {
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
