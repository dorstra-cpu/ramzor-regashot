type Rating = 1 | 2 | 3 | 4 | 5;

export function StarRating({ value, onChange, label = 'כמה זה עזר לי?' }: { value?: Rating; onChange: (r: Rating) => void; label?: string }) {
  return (
    <div className="stars" role="radiogroup" aria-label={label}>
      {([1, 2, 3, 4, 5] as Rating[]).map((n) => {
        const on = !!value && n <= value;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} מתוך 5`}
            className={`star${on ? ' is-on' : ''}`}
            onClick={() => onChange(n)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
