// Загальна помилка форми — коралова наліпка з чорним текстом і знаком оклику в білому кружечку.
// Область role="alert" існує завжди, тож нове повідомлення в ній програма зчитування
// оголошує одразу; порожня вона не займає місця
export default function FormAlert({ message }) {
  return (
    <div role="alert">
      {message && (
        <p
          style={{ '--tilt': '-1deg' }}
          className="tilt mt-6 flex items-center gap-3 rounded-tile border-3 border-ink bg-coral py-2.5 pr-4 pl-2.5 leading-snug font-bold text-ink shadow-sm"
        >
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-white font-display text-lg leading-none font-black"
          >
            !
          </span>
          {message}
        </p>
      )}
    </div>
  );
}
