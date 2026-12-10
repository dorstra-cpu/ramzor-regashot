import { HomeButton } from '../components/HomeButton';
import { GreenSmiley } from '../components/Icons';
import { useApp } from '../state';

// Shown after "הצלחתי להירגע".
export function Calm({ techniqueId }: { techniqueId: string }) {
  const { allTechniques: techniques } = useApp();
  const tech = techniques.find((t) => t.id === techniqueId);
  return (
    <main className="screen green-screen">
      <div className="center-stack">
        <GreenSmiley />
        <p className="big-line">כל הכבוד! הצלחת להירגע</p>
        {tech && (
          <p className="calm-note">
            מה שעזר לך: <strong>{tech.name}</strong>
            <br />
            זה נשמר בהיסטוריה שלך.
          </p>
        )}
      </div>
      <HomeButton />
    </main>
  );
}
