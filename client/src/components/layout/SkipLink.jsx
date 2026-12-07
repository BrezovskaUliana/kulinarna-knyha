// Перше посилання на сторінці: з клавіатури можна одразу перейти до вмісту, минаючи меню.
// Сховане, поки не отримає фокус: тоді одразу з’являється вгорі ліворуч над шапкою
export default function SkipLink() {
  return (
    <a
      href="#main"
      className="skip-link sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-paper focus:shadow-pop"
    >
      Перейти до основного вмісту
    </a>
  );
}
