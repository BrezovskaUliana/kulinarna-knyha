const TONES = {
  lemon: 'bg-lemon',
  lime: 'bg-lime',
  pink: 'bg-pink',
  sky: 'bg-sky',
  apricot: 'bg-apricot',
  coral: 'bg-coral',
  white: 'bg-white',
  tangerine: 'bg-tangerine',
  lilac: 'bg-lilac',
  mint: 'bg-mint',
};

const SIZES = {
  sm: 'border-[2.5px] px-[0.65em] py-[0.34em] text-[0.8rem] shadow-xs',
  md: 'border-3 px-[0.75em] py-[0.45em] text-base shadow-sm',
  lg: 'border-3 px-[0.9em] py-[0.5em] text-[1.12rem] shadow-sm',
};

// Нахилена наліпка-«пігулка» з текстом: час, ккал, «Легко!». rotate — кут у градусах; він
// передається змінною, тож класи на кшталт hover:rotate-0 можуть його перебити.
// Наліпку з текстом чують програми зчитування; якщо вона лише повторює те, що вже є
// поруч, той, хто її ставить, додає aria-hidden. Клас sticker — гачок для print.css
export default function Sticker({
  tone = 'lemon',
  rotate = 0,
  size = 'md',
  as = 'span',
  className = '',
  children,
  ...rest
}) {
  const Tag = as;

  return (
    <Tag
      {...rest}
      style={{ '--sticker-rotate': `${rotate}deg`, ...rest.style }}
      className={`sticker inline-flex rotate-(--sticker-rotate) items-center gap-[0.3em] rounded-full border-ink font-display leading-none font-extrabold text-ink ${TONES[tone]} ${SIZES[size]} ${className}`}
    >
      {children}
    </Tag>
  );
}
