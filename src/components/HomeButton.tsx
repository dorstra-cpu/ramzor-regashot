import { goHome } from '../router';

export function HomeButton({ variant = 'primary' }: { variant?: 'primary' | 'soft' | 'ghost' }) {
  return (
    <button type="button" className={`btn btn-${variant}`} onClick={goHome}>
      חזרה לרמזור
    </button>
  );
}
