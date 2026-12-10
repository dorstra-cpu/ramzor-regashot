import { COLOR_LABELS, COLOR_NAMES, LIGHT_ORDER } from '../colors';
import { GearIcon } from '../components/Icons';
import { Logo } from '../components/Logo';
import { navigate } from '../router';
import { useApp } from '../state';
import type { Color } from '../types';

// Where each colour leads.
const TARGET: Record<Color, string> = {
  red: 'red',
  orange: 'feel-orange',
  yellow: 'feel-yellow',
  green: 'green',
};

export function Home() {
  const { pressColor } = useApp();

  // Every press is recorded in the history (spec 4.1, 6).
  const press = (color: Color) => {
    pressColor(color);
    navigate(TARGET[color]);
  };

  return (
    <main className="screen home">
      <header className="topbar">
        <h1 className="app-title">רמזור רגשות</h1>
        <button
          type="button"
          className="icon-btn"
          aria-label="הגדרות"
          title="הגדרות"
          onClick={() => navigate('settings')}
        >
          <GearIcon />
        </button>
      </header>

      <nav className="traffic-light" aria-label="רמזור הרגשות">
        {LIGHT_ORDER.map((color) => (
          <button
            key={color}
            type="button"
            className={`light light-${color}`}
            onClick={() => press(color)}
          >
            <span className="lamp" aria-hidden="true" />
            <span className="light-text">
              <span className="light-name">{COLOR_NAMES[color]}</span>
              <span className="light-label">{COLOR_LABELS[color]}</span>
            </span>
          </button>
        ))}
      </nav>

      <footer className="home-footer">
        <Logo size={72} />
      </footer>
    </main>
  );
}
