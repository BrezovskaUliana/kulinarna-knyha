import { createContext } from 'react';
import Skeleton from '../ui/Skeleton.jsx';

// Від 1000px — звичайна таблиця в картці з контуром: чорний рядок заголовків з лимонним текстом,
// паперові рядки, між ними чорна лінія 2px. Вужче таблиця стає стосом карток-наліпок: кожен
// рядок — біла картка, кожна клітинка — блок з підписом колонки (його бере ::before з
// data-label). Розмітка одна для обох випадків. display:block стирає зі звичайної таблиці
// її роль для програм зчитування, тому ролі (table, row, cell…) вказані явно
const FRAME = 'lg:overflow-hidden lg:rounded-card lg:border-3 lg:border-ink lg:shadow-md';
const TABLE = 'w-full border-collapse text-left max-lg:block';
const HEAD_CELL =
  'px-4 py-3 font-display text-[0.74rem] leading-tight font-bold tracking-[0.06em] whitespace-nowrap text-lemon uppercase';
const BODY = 'max-lg:flex max-lg:flex-col max-lg:gap-5';
// Рядок можна сфокусувати цілком (після публікації фокус стає на рядок). Рамка фокусу
// в таблиці — всередині рядка, бо зовні її обрізає картка; у картки-наліпки — як усюди, зовні.
// Чорна рамка зливається з чорним заголовком і лініями, тому сфокусований рядок ще й залитий лимонним
const ROW =
  'lg:border-t-2 lg:border-ink lg:bg-paper lg:hover:bg-lemon/20 lg:focus-visible:bg-lemon lg:focus-visible:outline-offset-[-3px] max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-4 max-lg:gap-y-3 max-lg:rounded-tile max-lg:border-3 max-lg:border-ink max-lg:bg-white max-lg:focus-visible:bg-lemon max-lg:p-4 max-lg:shadow-sm max-sm:grid-cols-1';
const CELL = 'min-w-0 align-middle lg:px-4 lg:py-3 max-lg:block';
// Підпис колонки над значенням у картці
const LABEL =
  'max-lg:before:mb-1 max-lg:before:block max-lg:before:font-display max-lg:before:text-[0.68rem] max-lg:before:leading-tight max-lg:before:font-bold max-lg:before:tracking-[0.06em] max-lg:before:text-ink-soft max-lg:before:uppercase max-lg:before:content-[attr(data-label)]';
// Головна клітинка — заголовок картки на всю її ширину, відділений штриховою лінією
const PRIMARY =
  'font-display font-extrabold max-lg:col-span-full max-lg:border-b-2 max-lg:border-dashed max-lg:border-ink max-lg:pb-3 max-lg:text-[1.05rem]';
// Дії — рядок кнопок унизу картки
const ACTIONS =
  'max-lg:col-span-full max-lg:border-t-2 max-lg:border-dashed max-lg:border-ink max-lg:pt-3';

function cellClass(column) {
  const align = column.align === 'right' ? 'lg:text-right' : '';
  const role = column.primary ? PRIMARY : LABEL;
  return `${CELL} ${role} ${align} ${column.className ?? ''}`;
}

// Таблиця зайнята (перечитується після дії над рядком): кнопки дій у рядках (IconAction)
// лишаються на місці й у фокусі, але не спрацьовують
export const TableBusyContext = createContext(false);

// Рядок-заглушка тієї самої форми, що й справжній
function SkeletonRow({ columns, withActions }) {
  return (
    <tr aria-hidden="true" className={ROW}>
      {columns.map((column) => (
        <td
          key={column.key}
          data-label={column.primary ? undefined : column.header}
          className={cellClass(column)}
        >
          {column.primary ? (
            <span className="flex items-center gap-3">
              <Skeleton className="h-12 w-16 shrink-0 rounded-[10px] border-[2.5px] border-ink/20" />
              <Skeleton className="h-4 w-40 max-w-full rounded-full border-2 border-ink/15" />
            </span>
          ) : (
            <Skeleton className="inline-block h-4 w-24 max-w-full rounded-full border-2 border-ink/15 align-middle" />
          )}
        </td>
      ))}
      {withActions && (
        <td className={`${CELL} ${ACTIONS}`}>
          <span className="flex justify-end gap-2">
            <Skeleton className="size-11 rounded-full border-3 border-ink/15" />
            <Skeleton className="size-11 rounded-full border-3 border-ink/15" />
          </span>
        </td>
      )}
    </tr>
  );
}

// Таблиця адмін-панелі.
// columns: [{ key, header, cell(row), primary, align: 'left' | 'right', className }];
// actions(row) — кнопки в останній колонці «Дії»; empty — що показати, коли рядків немає;
// caption — назва таблиці для програм зчитування; ref — на обгортку таблиці (для useRowFocus).
// Заглушки замість рядків стоять, коли показати нічого: рядків ще немає або вкладка передала
// порожні rows, бо змінився запит. Під час перечитування того самого запиту рядки лишаються
// на місці разом із фокусом на їхніх кнопках, а таблиця позначена aria-busy. busy — кнопки дій
// у рядках не спрацьовують (за замовчуванням — поки йде завантаження), бо показують дані,
// які ось-ось зміняться. Поки йде завантаження, програма зчитування чує «Завантаження…».
// Рядки не анімуються
export default function AdminTable({
  ref,
  caption,
  columns,
  rows,
  rowKey = (row) => row.id,
  actions,
  loading = false,
  busy = loading,
  skeletonRows = 5,
  empty,
}) {
  if (!loading && rows.length === 0) return empty ?? null;

  return (
    <div ref={ref} className={FRAME}>
      {loading && (
        <p role="status" className="sr-only">
          Завантаження…
        </p>
      )}
      <table role="table" aria-busy={loading || undefined} className={TABLE}>
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="max-lg:sr-only">
          <tr role="row" className="bg-ink">
            {columns.map((column) => (
              <th
                key={column.key}
                role="columnheader"
                scope="col"
                className={`${HEAD_CELL} ${column.align === 'right' ? 'text-right' : ''}`}
              >
                {column.header}
              </th>
            ))}
            {actions && (
              <th role="columnheader" scope="col" className={`${HEAD_CELL} text-right`}>
                Дії
              </th>
            )}
          </tr>
        </thead>
        <tbody role="rowgroup" className={BODY}>
          {rows.length === 0
            ? Array.from({ length: skeletonRows }, (_, index) => (
                <SkeletonRow key={index} columns={columns} withActions={Boolean(actions)} />
              ))
            : rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  role="row"
                  data-row={rowKey(row)}
                  tabIndex={-1}
                  className={ROW}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      role="cell"
                      data-label={column.primary ? undefined : column.header}
                      className={cellClass(column)}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                  {actions && (
                    <td role="cell" className={`${CELL} ${ACTIONS}`}>
                      <div className="flex flex-wrap items-center justify-end gap-2 lg:flex-nowrap">
                        <TableBusyContext value={busy}>{actions(row)}</TableBusyContext>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
