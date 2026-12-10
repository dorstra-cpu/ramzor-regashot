import { useRoute } from './router';
import { AppProvider } from './state';
import { Calm } from './screens/Calm';
import { Feel } from './screens/Feel';
import { Green } from './screens/Green';
import { Home } from './screens/Home';
import { Red } from './screens/Red';
import { Settings } from './screens/Settings';
import { TechniqueList } from './screens/TechniqueList';
import { TechniquePage } from './screens/TechniquePage';

function Screen() {
  const route = useRoute();

  if (route.startsWith('calm-')) return <Calm key={route} techniqueId={route.slice(5)} />;
  if (route.startsWith('tech-')) return <TechniquePage key={route} id={route.slice(5)} />;

  switch (route) {
    case 'green':
      return <Green />;
    case 'red':
      return <Red />;
    case 'feel-yellow':
      return <Feel key="y" color="yellow" />;
    case 'feel-orange':
      return <Feel key="o" color="orange" />;
    case 'list-yellow':
      return <TechniqueList key="y" color="yellow" />;
    case 'list-orange':
      return <TechniqueList key="o" color="orange" />;
    case 'settings-history':
      return <Settings tab="history" />;
    case 'settings':
    case 'settings-add':
      return <Settings tab="add" />;
    case 'settings-manage':
      return <Settings tab="manage" />;
    case 'settings-learn':
      return <Settings tab="learn" />;
    default:
      return <Home />;
  }
}

export function App() {
  return (
    <AppProvider>
      <Screen />
    </AppProvider>
  );
}
