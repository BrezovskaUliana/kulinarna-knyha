// Кольори скотчу з дизайну: напівпрозорі, світліші за палітру
const TONES = {
  lemon: 'bg-[rgb(255_238_160/0.88)]',
  lime: 'bg-[rgb(185_240_100/0.9)]',
  sky: 'bg-[rgb(125_199_255/0.9)]',
  pink: 'bg-[rgb(255_138_196/0.9)]',
};

// Смужка скотчу на поляроїді, картці чи модальному вікні. Місце й нахил задає className
// (наприклад, "-top-4 left-1/2 -translate-x-1/2 -rotate-4")
export default function Tape({ tone = 'lemon', className = '' }) {
  return <span aria-hidden="true" className={`tape ${TONES[tone]} ${className}`} />;
}
