import { Inbox } from 'lucide-react';

// Порожній стан: коли список порожній, пояснюємо чому і що робити далі. `icon` — компонент іконки lucide
export default function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-line-strong/50 bg-surface/70 px-6 py-12 text-center sm:px-10">
      <span className="mb-5 grid size-16 place-items-center rounded-full bg-primary-soft text-primary-strong">
        <Icon className="size-7" strokeWidth={1.75} />
      </span>
      <h2 className="text-2xl">{title}</h2>
      {text && <p className="mt-2 text-muted">{text}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
