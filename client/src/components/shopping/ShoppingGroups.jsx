import { PRODUCT_GROUPS, formatQuantity, groupItems } from '@cookbook/shared';
import Checkbox from '../ui/Checkbox.jsx';

const TAG_FILLS = [
  'bg-lemon',
  'bg-lime',
  'bg-sky',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];

// Колір мітки — за місцем групи в довіднику: «овочі» завжди лимонні, «м’ясо» завжди блакитне
function tagFill(code) {
  const index = PRODUCT_GROUPS.findIndex((group) => group.code === code);
  return TAG_FILLS[Math.max(index, 0) % TAG_FILLS.length];
}

// Підпис прапорця: назва продукту ліворуч, кількість праворуч. Кількість теж у підписі, тож
// натиснути можна будь-де в рядку, а програма зчитування чує «Картопля 1,5 кг»
function ItemLabel({ item }) {
  return (
    <span className="flex items-baseline justify-between gap-4">
      <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>{' '}
      <span className="shrink-0 font-display text-[0.92rem] font-bold whitespace-nowrap">
        {formatQuantity(item.quantity, item.unit)}
      </span>
    </span>
  );
}

// Пункти списку за групами продуктів у порядку довідника (groupItems зі shared, як і в PDF).
// Від 1000 px групи стоять у дві колонки, на папері — теж. Кількість пунктів біля назви групи
// лише для очей: програма зчитування й так називає кількість пунктів у списку.
// На папері закреслення купленого — чорне, як і весь текст
export default function ShoppingGroups({ items, onToggle }) {
  if (items.length === 0) {
    return (
      <p className="font-hand text-[1.6rem] leading-[1.2] font-bold">
        У цьому списку немає продуктів
      </p>
    );
  }

  return (
    <div className="gap-x-14 lg:columns-2 print:columns-2 print:gap-x-10 print:**:decoration-current!">
      {groupItems(items).map((group) => (
        <div key={group.group} className="mb-9 break-inside-avoid print:mb-5">
          <div
            className={`mb-2 inline-flex items-center gap-2.5 rounded-tag border-3 border-ink py-1.5 pr-1.5 pl-3.5 shadow-xs print:border-0 print:p-0 ${tagFill(group.group)}`}
          >
            <h3 className="font-display text-[1.02rem] leading-tight font-extrabold tracking-[-0.01em] first-letter:uppercase">
              {group.label}
            </h3>
            <span
              aria-hidden="true"
              className="grid h-7 min-w-7 place-items-center rounded-full border-[2.5px] border-ink bg-white px-1.5 font-display text-[0.8rem] leading-none font-black print:hidden"
            >
              {group.items.length}
            </span>
          </div>
          <ul>
            {group.items.map((item) => (
              <li
                key={item.id}
                className="border-b-2 border-dashed border-ink py-1 last:border-b-0"
              >
                <Checkbox
                  strike
                  checked={item.checked}
                  onChange={(event) => onToggle(item.id, event.target.checked)}
                  label={<ItemLabel item={item} />}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
