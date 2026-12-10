import { HomeButton } from '../components/HomeButton';
import { GreenSmiley } from '../components/Icons';

export function Green() {
  return (
    <main className="screen green-screen">
      <div className="center-stack">
        <GreenSmiley />
        <p className="big-line">איזה כיף שאתה מרגיש טוב!</p>
      </div>
      <HomeButton />
    </main>
  );
}
