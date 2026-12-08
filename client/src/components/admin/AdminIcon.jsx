import Icon from '../icons/Icon.jsx';

// Спільні атрибути: лінія кольору тексту з круглими кінцями, як у наборі Icon
const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

// Корпус замка спільний для «зачинено» й «відчинено»
const LOCK_BODY =
  'M5.7 11.2c4.2-.3 8.4-.3 12.6 0 .6 0 1.1.5 1.1 1.1l-.2 6.8c0 .7-.6 1.2-1.2 1.2H6c-.7 0-1.2-.5-1.2-1.2l-.2-6.8c0-.6.5-1.1 1.1-1.1z';

const ICONS = {
  pencil: (
    <>
      <path d="M4.3 19.7l.9-4.4L15.5 5c.9-.9 2.3-.9 3.2 0l.3.3c.9.9.9 2.3 0 3.2L8.7 18.8z" />
      <path d="M13.6 6.9l3.5 3.5" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.7c5.3-.4 10.7-.4 16 0" />
      <path d="M9.3 6.5V4.8c0-.6.5-1.1 1.1-1.1h3.2c.6 0 1.1.5 1.1 1.1v1.7" />
      <path d="M6.2 7l1 12.3c.1.9.8 1.6 1.7 1.6h6.2c.9 0 1.6-.7 1.7-1.6l1-12.3" />
      <path d="M10.2 10.8v6.1M13.8 10.8v6.1" />
    </>
  ),
  lock: (
    <>
      <path d={LOCK_BODY} />
      <path d="M8 11.1V8.3C8 5.9 9.8 4 12 4s4 1.9 4 4.3v2.8" />
      <path d="M12 14.5v2.6" />
    </>
  ),
  unlock: (
    <>
      <path d={LOCK_BODY} />
      <path d="M8 11.1V8.3C8 5.9 9.8 4 12 4c1.7 0 3.1 1 3.7 2.6" />
      <path d="M12 14.5v2.6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.2c2.6 1.6 5.2 2.3 7.8 2.3.2 6.6-2.4 12-7.8 15.3C6.6 17.5 4 12.1 4.2 5.5c2.6 0 5.2-.7 7.8-2.3z" />
      <path d="M8.9 12.1l2.2 2.3 4.1-4.5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.8 12.1C5 8 8.2 5.8 12 5.8s7 2.2 9.2 6.3C19 16.2 15.8 18.3 12 18.3s-7-2.1-9.2-6.2z" />
      <circle cx="12" cy="12" r="2.9" />
    </>
  ),
};

// Іконки адмін-панелі (олівець, кошик, замок, щит, око) у манері набору Icon: поле 24×24,
// лінія кольору тексту, приховані від програм зчитування. Назву, якої тут немає (check, close,
// people…), малює Icon, тож у пропі icon кнопок і плиток можна вказувати назви з обох наборів
export default function AdminIcon({ name, className = '' }) {
  if (!ICONS[name]) return <Icon name={name} className={className} />;

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...STROKE}>
      {ICONS[name]}
    </svg>
  );
}
