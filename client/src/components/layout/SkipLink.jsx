import Sticker from '../decor/Sticker.jsx';

// Перше посилання на сторінці: з клавіатури можна одразу перейти до вмісту, минаючи меню.
// Лимонна наліпка чекає над краєм екрана й, отримавши фокус, з’являється вгорі ліворуч
// над шапкою. Клас skip-link ховає її під час друку
export default function SkipLink() {
  return (
    <Sticker
      as="a"
      href="#main"
      rotate={-2}
      className="skip-link fixed -top-24 left-4 z-[200] min-h-11 no-underline focus:top-4"
    >
      Перейти до основного вмісту
    </Sticker>
  );
}
