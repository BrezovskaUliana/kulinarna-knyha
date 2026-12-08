import { CalendarHeart, Mail } from 'lucide-react';
import { formatDate } from '../../utils/format.js';
import { Sparkle } from '../decor/Doodles.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import { RoleBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';

// Біла «пігулка» з іконкою: пошта й дата реєстрації
const FACT =
  'inline-flex max-w-full items-center gap-2 rounded-full border-[2.5px] border-ink bg-white px-3.5 py-2 text-[0.94rem] leading-[1.25] font-semibold shadow-xs';
const FACT_ICON = 'size-[18px] shrink-0';

// Картка-наліпка користувача: аватар з першою літерою імені й кухарським ковпаком, ім’я
// (єдиний h1 сторінки), роль, пошта, дата реєстрації й кнопка «Додати рецепт».
// Картка нахилена на −1°, тож надзаголовок і рукописна підказка в ній — ще на −1° (разом −2°)
export default function ProfileCard({ user, titleId }) {
  // Array.from ділить рядок на цілі символи, тож емодзі на початку імені не розпадається навпіл
  const initial = Array.from(user.name.trim())[0]?.toLocaleUpperCase('uk') ?? '?';

  return (
    <div
      style={{ '--tilt': '-1deg' }}
      className="tilt relative rounded-card border-3 border-ink bg-lemon px-[clamp(22px,3.2vw,44px)] pt-[clamp(38px,4vw,52px)] pb-[clamp(26px,3.2vw,40px)] shadow-lg max-sm:shadow-md"
    >
      <Tape tone="sky" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <Tape tone="pink" className="-right-7 -bottom-2 -rotate-[38deg] max-sm:hidden" />

      <div className="flex flex-wrap items-center gap-x-7 gap-y-6">
        {/* Аватар лише прикрашає: ім’я стоїть поруч у заголовку */}
        <div aria-hidden="true" className="relative shrink-0">
          <span className="grid size-[116px] -rotate-6 place-items-center rounded-full border-3 border-ink bg-pink font-display text-[3.3rem] leading-none font-black shadow-md max-sm:size-24 max-sm:text-[2.7rem]">
            {initial}
          </span>
          <span className="absolute -top-4 -right-3 grid size-[50px] rotate-12 place-items-center rounded-full border-3 border-ink bg-white shadow-xs max-sm:size-11">
            <Icon name="chef" className="size-8 max-sm:size-7" />
          </span>
          <Sparkle tone="white" className="absolute -bottom-2 -left-4 size-8" />
        </div>

        <div className="min-w-0 flex-1 basis-56">
          <p className="eyebrow -rotate-1">
            <Icon name="user" className="size-4 shrink-0" />
            Особистий кабінет
          </p>
          <h1
            id={titleId}
            className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.75rem)] leading-[1.05] font-black tracking-[-0.04em] wrap-break-word"
          >
            {user.name}
          </h1>
          <RoleBadge role={user.role} className="mt-3" />
        </div>
      </div>

      <ul className="mt-7 flex flex-wrap gap-2.5">
        <li className={FACT}>
          <Mail strokeWidth={2.4} className={FACT_ICON} />
          <span className="sr-only">Пошта:</span>
          <span className="min-w-0 wrap-anywhere">{user.email}</span>
        </li>
        <li className={FACT}>
          <CalendarHeart strokeWidth={2.4} className={FACT_ICON} />З нами з{' '}
          {formatDate(user.createdAt)}
        </li>
      </ul>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
        <Button variant="primary" size="lg" icon="plus" to="/recipes/new" className="max-sm:w-full">
          Додати рецепт
        </Button>
        <p className="flex -rotate-1 items-center gap-2 font-hand text-[1.45rem] leading-[1.05] font-bold">
          <Sparkle tone="pink" className="size-5 shrink-0" />
          поділись фірмовою стравою
        </p>
      </div>

      {/* Каракулі навколо картки — лише на широких екранах, де є вільне місце */}
      <Sparkle tone="pink" className="absolute -top-7 -left-7 size-11 max-lg:hidden" />
      <Sparkle
        tone="sky"
        className="absolute right-[22%] -bottom-6 size-8 [animation-delay:-1.4s] max-lg:hidden"
      />
    </div>
  );
}
