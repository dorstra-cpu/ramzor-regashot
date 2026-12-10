import { HomeButton } from '../components/HomeButton';
import { BigHeart } from '../components/Icons';

export function Red() {
  return (
    <main className="screen red-screen">
      <div className="center-stack">
        <BigHeart />
        {/* Spec 4.6, verbatim. */}
        <p className="red-text">זה קשה עכשיו, אבל זה יעבור. עד אז, שמור על עצמך ❤️</p>
      </div>
      <HomeButton variant="soft" />
    </main>
  );
}
