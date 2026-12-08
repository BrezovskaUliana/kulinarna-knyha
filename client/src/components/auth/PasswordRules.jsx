import Icon from '../icons/Icon.jsx';

// Ті самі вимоги, що й у passwordSchema (shared/src/schemas/auth.js): щонайменше 8 символів,
// хоча б одна літера будь-якої абетки й одна цифра
const RULES = [
  { label: '8+ символів', test: (value) => value.length >= 8 },
  { label: 'літера', test: (value) => /\p{L}/u.test(value) },
  { label: 'цифра', test: (value) => /\d/.test(value) },
];

// Живий список вимог під полем пароля: виконана вимога стає лаймовою наліпкою з галочкою.
// Поле посилається на блок через aria-describedby, тож програма зчитування прочитає вимоги
// разом з їхнім станом, коли користувач стане на поле
export default function PasswordRules({ id, value }) {
  return (
    <div id={id} className="mt-1">
      <span className="sr-only">Пароль має містити:</span>
      <ul className="flex flex-wrap gap-2">
        {RULES.map((rule) => {
          const met = rule.test(value);
          return (
            <li
              key={rule.label}
              className={`inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink py-1 pr-3 pl-1 text-sm leading-none font-bold text-ink transition-colors ${met ? 'bg-lime shadow-xs' : 'bg-white'}`}
            >
              <span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-full border-2 border-ink bg-white"
              >
                {met && <Icon name="check" className="size-3.5" />}
              </span>
              {rule.label}
              <span className="sr-only">{met ? ' — є' : ' — ще немає'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
