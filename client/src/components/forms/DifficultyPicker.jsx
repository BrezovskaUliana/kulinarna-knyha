import { useId } from 'react';
import { useFormContext } from 'react-hook-form';
import { DIFFICULTY_LABELS } from '@cookbook/shared';
import FieldError from './FieldError.jsx';

// Колір обраної «пігулки» і скільки поділок маленької шкали зафарбовано
const LEVELS = {
  EASY: { fill: 'peer-checked:bg-lime', bars: 1 },
  MEDIUM: { fill: 'peer-checked:bg-lemon', bars: 2 },
  HARD: { fill: 'peer-checked:bg-tangerine', bars: 3 },
};
const BAR_HEIGHTS = ['h-2', 'h-3', 'h-4'];

// Складність — три радіокнопки-«пігулки» в fieldset. Самі радіокнопки сховані візуально, але
// лишаються справжніми: стрілки перемикають варіант, рамку фокусу малює «пігулка» поруч.
// Обрана стоїть «втиснутою» і зафарбована: Легко — лайм, Середньо — лимон, Складно — мандарин
export default function DifficultyPicker() {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const errorId = useId();
  const error = errors.difficulty?.message;

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[0.95rem] leading-snug font-bold text-ink">
        Складність
        <span aria-hidden="true" className="ml-0.5">
          *
        </span>
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {Object.entries(LEVELS).map(([code, level]) => (
          <label key={code}>
            <input
              type="radio"
              value={code}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              {...register('difficulty')}
              className="peer sr-only"
            />
            <span
              className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border-3 px-4 font-display text-[0.92rem] leading-none font-bold text-ink shadow-sm [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s] hover:translate-px hover:shadow-xs peer-checked:translate-[3px] peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink ${error ? 'border-coral bg-coral/10' : 'border-ink bg-white'} ${level.fill}`}
            >
              <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
                {BAR_HEIGHTS.map((height, index) => (
                  <span
                    key={height}
                    className={`w-[6px] rounded-[2px] border-2 border-ink ${height} ${index < level.bars ? 'bg-ink' : 'bg-white'}`}
                  />
                ))}
              </span>
              {DIFFICULTY_LABELS[code]}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <FieldError id={errorId} className="mt-1.5">
          {error}
        </FieldError>
      )}
    </fieldset>
  );
}
