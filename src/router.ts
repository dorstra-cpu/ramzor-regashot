import { useEffect, useState } from 'react';

// Tiny hash router. Routes are plain names (e.g. #green, #feel-yellow) so the
// app works from any static host or a local file, and the back button works.
function read(): string {
  return decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));
}

export function useRoute(): string {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(route: string) {
  const next = route ? `#${route}` : '#home';
  if (window.location.hash === next) return;
  window.location.hash = next;
}

export function goHome() {
  navigate('home');
}
