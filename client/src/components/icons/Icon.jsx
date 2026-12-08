// Іконки дизайну, намальовані «від руки». Колір лінії — колір тексту (currentColor);
// розмір, заливку (fill-*) і товщину лінії (stroke-*) задає className.
// Атрибути стоять на самому <svg>, тож класи їх перебивають
const ICONS = {
  search: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M10.6 3.6c3.9-.2 7.1 2.9 7 6.8-.1 3.9-3.2 6.9-7.1 6.8-3.8-.1-6.8-3.2-6.7-7 .1-3.6 3.1-6.5 6.8-6.6z" />
        <path d="M15.7 15.9l5.1 5" />
      </>
    ),
  },
  clock: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M12 3.2c4.9 0 8.9 3.9 8.8 8.9-.1 4.8-4 8.7-8.9 8.7-4.8-.1-8.7-4-8.6-8.9C3.4 7 7.2 3.2 12 3.2z" />
        <path d="M12 7.3v5.1l3.3 2" />
      </>
    ),
  },
  flame: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.3,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M12 21.2c-4 0-6.9-2.8-6.9-6.6 0-3.4 2.3-5.5 3.7-7.7.4 1.8 1.3 2.9 2.4 3.4-.3-3.5 1-6.4 3.7-8.3 0 3.5 4 6 4 11.8 0 4.2-3 7.4-6.9 7.4z" />
        <path d="M12 21.2c-1.7 0-2.9-1.2-2.9-2.9 0-1.8 1.5-2.8 2.1-4.2 1.6 1.2 3.7 2.4 3.7 4.3 0 1.6-1.2 2.8-2.9 2.8z" />
      </>
    ),
  },
  // Без заливки за замовчуванням: колір серця задає fill-* (наприклад, fill-coral)
  heart: {
    attrs: { stroke: 'currentColor', strokeWidth: 2.3, strokeLinejoin: 'round' },
    body: (
      <path d="M12 20.4s-7.7-4.6-8.9-9.7C2.3 7.2 4.5 4.3 7.7 4.3c2 0 3.4 1.1 4.3 2.6.9-1.5 2.4-2.6 4.4-2.6 3.2 0 5.3 2.9 4.5 6.4-1.2 5.1-8.9 9.7-8.9 9.7z" />
    ),
  },
  // Заливку зірки задає fill-* (fill-lemon у рейтингу)
  star: {
    attrs: { stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round' },
    body: <path d="M12 2.6l2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 16.9l-5.7 3 1.2-6.3-4.6-4.4 6.3-.8z" />,
  },
  cart: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M2.8 3.8h2.7l2.4 11.4h10.4l2.1-8.3H6.6" />
        <circle cx="9.6" cy="19.6" r="1.5" />
        <circle cx="17" cy="19.6" r="1.5" />
      </>
    ),
  },
  download: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M12 3.4v11.2" />
        <path d="M7.4 10.3l4.6 4.6 4.6-4.6" />
        <path d="M4.4 19.6c5 .4 10.1.4 15.2 0" />
      </>
    ),
  },
  plus: {
    attrs: { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' },
    body: <path d="M12 5v14M5 12h14" />,
  },
  minus: {
    attrs: { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' },
    body: <path d="M5 12h14" />,
  },
  check: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 3,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: <path d="M4.6 12.6l4.6 4.5L19.4 6.6" />,
  },
  menu: {
    attrs: { fill: 'none', stroke: 'currentColor', strokeWidth: 2.8, strokeLinecap: 'round' },
    body: <path d="M4 7h16M4 12.2h16M4 17.4h10" />,
  },
  close: {
    attrs: { fill: 'none', stroke: 'currentColor', strokeWidth: 2.8, strokeLinecap: 'round' },
    body: <path d="M6 6l12 12M18 6L6 18" />,
  },
  user: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.4,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M12 3.6c2.4 0 4.2 1.9 4.2 4.3S14.4 12.3 12 12.3 7.8 10.3 7.8 7.9 9.6 3.6 12 3.6z" />
        <path d="M4.4 20.4c.6-4 3.8-6.3 7.6-6.3s7 2.3 7.6 6.3" />
      </>
    ),
  },
  arrow: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M4 12.3c5-.3 10-.3 15 0" />
        <path d="M13.4 6.4l5.9 5.9-5.9 5.9" />
      </>
    ),
  },
  up: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M12 20V5" />
        <path d="M6 10.6L12 4.6l6 6" />
      </>
    ),
  },
  people: {
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2.3,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <circle cx="9" cy="8" r="3.4" />
        <path d="M2.8 19.6c.5-3.5 3-5.5 6.2-5.5s5.7 2 6.2 5.5" />
        <path d="M15.6 4.9c1.8.3 3 1.6 3 3.3s-1.2 3-3 3.3" />
        <path d="M17.6 14.4c2 .6 3.3 2.4 3.6 5.2" />
      </>
    ),
  },
  // Суцільна чотирипроменева зірочка: колір і контур задають fill-* та stroke-*
  sparkle: {
    attrs: {},
    body: (
      <path d="M12 1.6c.9 5.7 3.4 8.6 9.6 10.4-6.2 1.9-8.7 4.8-9.6 10.4-.9-5.6-3.4-8.5-9.6-10.4C8.6 10.2 11.1 7.3 12 1.6z" />
    ),
  },
  // Кухарський ковпак з логотипа; єдина іконка з полем 48×48
  chef: {
    viewBox: '0 0 48 48',
    attrs: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 3,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    body: (
      <>
        <path d="M14.5 30.5c-5.6.4-9.4-3.6-8.6-8.5.8-4.6 5.7-7 9.9-5 1-5.2 4.7-8.6 9.1-8.4 4.4.2 7.8 3.6 8.4 8.3 4.3-2 9.2.6 9.6 5.4.4 4.8-3.6 8.5-9.2 8.2" />
        <path d="M14.5 30.5l.6 9.1c5.9.9 11.9.9 17.8 0l.8-9.1" />
        <path d="M15.5 34.6c5.7.7 11.4.7 17.1 0" />
      </>
    ),
  },
};

// Іконка за назвою. Без title вона декоративна (прихована від програм зчитування),
// з title — це зображення з підписом
export default function Icon({ name, className = '', title }) {
  const { viewBox = '0 0 24 24', attrs, body } = ICONS[name];
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': 'true' };

  return (
    <svg viewBox={viewBox} className={className} {...attrs} {...a11y}>
      {body}
    </svg>
  );
}
