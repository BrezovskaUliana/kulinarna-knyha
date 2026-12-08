import { Steam } from '../decor/Doodles.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Button from './Button.jsx';

// Стан помилки на місці вмісту: та сама картка-наліпка, що й порожній стан, але з кораловою
// тінню й «пригорілим» малюнком (вогник і дим). `onRetry` додає кнопку повтору,
// `action` — довільну дію. Програма зчитування одразу оголошує заголовок і повідомлення
export default function ErrorState({
  title = 'Щось пішло не так',
  message = 'Не вдалося завантажити дані. Перевірте з’єднання та спробуйте ще раз.',
  onRetry,
  action,
  headingLevel = 2,
  className = '',
}) {
  const Heading = `h${headingLevel}`;

  return (
    <div
      style={{ '--tilt': '1deg' }}
      className={`tilt relative mx-auto flex max-w-xl flex-col items-center rounded-card border-3 border-ink bg-white px-6 pt-14 pb-10 text-center shadow-md shadow-coral sm:px-10 ${className}`}
    >
      <Tape tone="pink" className="-top-4 right-10 rotate-6" />
      <div
        aria-hidden="true"
        className="relative grid size-24 rotate-6 place-items-center rounded-full border-3 border-ink bg-coral shadow-sm"
      >
        <Steam className="absolute -top-10 left-1/2 h-9 w-12 -translate-x-1/2 text-ink" />
        <Icon name="flame" className="size-12" />
      </div>
      <div role="alert">
        <Heading className="mt-6 text-[1.6rem] max-sm:text-[1.35rem]">{title}</Heading>
        <p className="mt-2 max-w-md text-ink-soft">{message}</p>
      </div>
      {(onRetry || action) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <Button variant="default" icon="arrow" onClick={onRetry}>
              Спробувати ще раз
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
