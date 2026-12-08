// Колір кружечка за id: у кожного користувача свій і щоразу той самий
const FILLS = [
  'bg-lemon',
  'bg-lime',
  'bg-sky',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];

// Кружечок з першою літерою імені. Лише прикраса: ім’я завжди написане поруч
export default function UserAvatar({ user }) {
  const initial = Array.from(user.name.trim())[0]?.toUpperCase() ?? '?';

  return (
    <span
      aria-hidden="true"
      className={`grid size-10 shrink-0 place-items-center rounded-full border-[2.5px] border-ink font-display text-base leading-none font-black text-ink ${FILLS[user.id % FILLS.length]}`}
    >
      {initial}
    </span>
  );
}
