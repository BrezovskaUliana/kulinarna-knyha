import { Sparkle, SquiggleArrow, Steam } from '../decor/Doodles.jsx';
import SpinBadge from '../home/SpinBadge.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';

// Кругла печатка реєстрації: лимонне коло, по краю якого повільно обертається пунктирне кільце
function FieldsStamp() {
  return (
    <div className="relative grid size-full rotate-[10deg] place-content-center rounded-full border-3 border-ink bg-lemon text-center shadow-sm">
      <span className="absolute inset-[7px] animate-spin rounded-full border-2 border-dashed border-ink [animation-duration:14s]" />
      <span className="font-display text-[2.6rem] leading-[0.9] font-black max-xl:text-[2.1rem]">
        3
      </span>
      <span className="font-display text-[0.8rem] leading-[1.15] font-bold max-xl:text-[0.7rem]">
        поля —<br />і готово
      </span>
    </div>
  );
}

// Що малюємо навколо картки на кожній сторінці: тарілку з парою, магніт, круглу наліпку
// й рукописну підказку зі стрілкою до форми
const DOODLES = {
  login: {
    plate: 'bg-white',
    plateIcon: <Icon name="chef" className="size-[56%] text-ink" />,
    magnet: { tone: 'bg-lime', slug: 'deserty' },
    badge: <SpinBadge className="relative size-full drop-shadow-[5px_5px_0_var(--color-ink)]" />,
    note: ['тисни —', 'і до плити!'],
  },
  register: {
    plate: 'bg-lemon',
    plateIcon: <CategoryIcon slug="vypichka" className="size-[64%]" />,
    magnet: { tone: 'bg-sky', slug: 'salaty' },
    badge: <FieldsStamp />,
    note: ['ще мить —', 'і ти з нами!'],
  },
};

// Прикраси обабіч картки, лише від 1000 px: ліворуч тарілка з парою (погойдується) і магніт,
// праворуч наліпка й підказка зі стрілкою до кнопки. Місця відраховано від країв картки, тож на неї
// не заходять; до 1240 px вони менші. Блок декоративний: схований від програм зчитування, без клацань
export default function AuthDoodles({ variant }) {
  const doodles = DOODLES[variant];

  return (
    <div aria-hidden="true" className="doodle pointer-events-none max-lg:hidden">
      <div className="absolute top-[7%] right-[calc(100%+64px)] animate-bob max-xl:right-[calc(100%+36px)]">
        <Steam className="absolute -top-[66px] left-1/2 h-[62px] w-[84px] -translate-x-1/2 text-ink max-xl:-top-[56px] max-xl:h-[52px] max-xl:w-[70px]" />
        <div
          className={`grid size-[136px] -rotate-6 place-items-center rounded-full border-3 border-ink shadow-md max-xl:size-[112px] ${doodles.plate}`}
        >
          {doodles.plateIcon}
        </div>
      </div>

      <div
        className={`absolute right-[calc(100%+118px)] bottom-[15%] grid size-[88px] rotate-[8deg] place-items-center rounded-full border-3 border-ink shadow-sm max-xl:right-[calc(100%+44px)] max-xl:size-[76px] ${doodles.magnet.tone}`}
      >
        <CategoryIcon slug={doodles.magnet.slug} className="size-[66%]" />
      </div>
      <Sparkle
        tone="white"
        className="absolute top-[44%] right-[calc(100%+150px)] size-9 [animation-delay:-0.6s] max-xl:hidden"
      />

      <div className="absolute top-[3%] left-[calc(100%+44px)] size-[150px] max-xl:left-[calc(100%+28px)] max-xl:size-[120px]">
        {doodles.badge}
      </div>

      <div className="absolute bottom-[124px] left-[calc(100%+18px)] h-[150px] w-[230px] max-xl:h-[130px] max-xl:w-[190px]">
        <p className="absolute top-0 right-0 -rotate-6 font-hand text-[1.65rem] leading-[0.95] font-bold whitespace-nowrap text-ink max-xl:text-[1.4rem]">
          {doodles.note[0]}
          <br />
          {doodles.note[1]}
        </p>
        <SquiggleArrow className="absolute bottom-0 left-0 h-[100px] w-[180px] text-ink max-xl:h-[84px] max-xl:w-[150px]" />
      </div>
    </div>
  );
}
