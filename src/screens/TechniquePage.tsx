import { COLOR_NAMES } from '../colors';
import { HomeButton } from '../components/HomeButton';
import { RichText } from '../components/RichText';
import { StarRating } from '../components/StarRating';
import { navigate } from '../router';
import { useApp } from '../state';
import { escalate } from './TechniqueList';

export function TechniquePage({ id }: { id: string }) {
  const { allEmotions: emotions, allTechniques: techniques, markEscalated, rateTechnique, currentRating, markCalmed } = useApp();
  const tech = techniques.find((t) => t.id === id);

  if (!tech) {
    return (
      <main className="screen">
        <h1 className="screen-title">הטכניקה לא נמצאה</h1>
        <HomeButton />
      </main>
    );
  }

  const rating = currentRating(tech.id);
  const owners = emotions.filter((e) => tech.emotionIds.includes(e.id));

  return (
    <main className={`screen tone-${tech.color}`}>
      <div className="tech-meta">
        <span className={`tone-chip tone-chip-${tech.color}`}>
          <span className="tone-dot" aria-hidden="true" />
          <strong>{COLOR_NAMES[tech.color]}</strong>
        </span>
        {owners.map((e) => (
          <span key={e.id} className="emotion-tag">
            <span aria-hidden="true">{e.emoji}</span> {e.name}
          </span>
        ))}
      </div>

      <h1 className="screen-title tech-title">{tech.name}</h1>

      <article className="instructions">
        <h2 className="sub-title">איך עושים את זה?</h2>
        <p><RichText text={tech.instructions} /></p>
      </article>

      <section className="rating-box">
        <h2 className="rating-title">כמה זה עזר לי?</h2>
        <StarRating value={rating} onChange={(r) => rateTechnique(tech.id, r)} />
        <p className="rating-saved" aria-live="polite">{rating ? 'תודה! הדירוג נשמר.' : '\u00a0'}</p>
      </section>

      <div className="bottom-actions">
        <button
          type="button"
          className="btn btn-green"
          onClick={() => {
            markCalmed(tech.id);
            navigate(`calm-${tech.id}`);
          }}
        >
          הצלחתי להירגע
        </button>
        <button type="button" className="btn btn-primary" onClick={() => navigate(`list-${tech.color}`)}>
          נסה טכניקה אחרת
        </button>
        {tech.color === 'yellow' && (
          <button type="button" className="btn btn-orange" onClick={() => escalate(markEscalated)}>
            לא עזר, עבור לכתום
          </button>
        )}
        <HomeButton variant="ghost" />
      </div>
    </main>
  );
}
