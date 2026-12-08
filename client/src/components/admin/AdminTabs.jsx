import CountBadge from '../layout/CountBadge.jsx';

const tabId = (key) => `admin-tab-${key}`;
const panelId = (key) => `admin-panel-${key}`;

// Вкладка-«пігулка»: обрана стоїть «втиснутою» — чорна з лимонним текстом, без тіні;
// решта білі з тінню 3px і рожевіють під курсором
const TAB =
  'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[2.5px] border-ink px-[1.1em] font-display text-[0.95rem] leading-none font-bold whitespace-nowrap [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s] max-sm:text-[0.88rem]';
const TAB_OFF =
  'bg-white text-ink shadow-[3px_3px_0_var(--color-ink)] hover:translate-[2px] hover:bg-pink hover:shadow-[1px_1px_0_var(--color-ink)]';
const TAB_ON = 'translate-[3px] bg-ink text-lemon shadow-none';

// Куди переходить фокус зі стрілками й Home/End (по колу); null — клавіша не для вкладок
function nextIndex(key, index, count) {
  if (key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowLeft') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

// Вкладки за шаблоном WAI-ARIA: у порядку Tab фокус отримує лише обрана вкладка, між вкладками
// ходять стрілками, і вкладка обирається одразу. tabs: [{ key, label, count, countText }] — count
// показується рожевим кружечком, а програма зчитування чує «, countText: count». children — вміст
// обраної вкладки; у DOM є лише її панель, тому aria-controls стоїть тільки на обраній вкладці.
// На вузькому екрані вкладки переносяться на новий рядок, а не виїжджають за край
export default function AdminTabs({ label, tabs, activeKey, onSelect, children }) {
  function handleKeyDown(event, index) {
    const next = nextIndex(event.key, index, tabs.length);
    if (next === null) return;
    event.preventDefault();
    onSelect(tabs[next].key);
    document.getElementById(tabId(tabs[next].key))?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-3">
        {tabs.map((tab, index) => {
          const selected = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              id={tabId(tab.key)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={selected ? panelId(tab.key) : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(tab.key)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`${TAB} ${selected ? TAB_ON : TAB_OFF}`}
            >
              {tab.label}
              {tab.count > 0 && (
                <CountBadge count={tab.count} srText={`, ${tab.countText}: ${tab.count}`} />
              )}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={panelId(activeKey)}
        aria-labelledby={tabId(activeKey)}
        className="mt-[clamp(20px,2.6vw,32px)]"
      >
        {children}
      </div>
    </>
  );
}
