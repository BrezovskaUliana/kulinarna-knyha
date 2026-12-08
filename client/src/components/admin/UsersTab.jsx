import { useCallback, useState } from 'react';
import { ROLES } from '@cookbook/shared';
import Badge, { RoleBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Pagination from '../ui/Pagination.jsx';
import SearchForm from '../ui/SearchForm.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getAdminUsers } from '../../services/admin.js';
import { formatDate, formatNumber, pluralize } from '../../utils/format.js';
import AdminTable from './AdminTable.jsx';
import IconAction from './IconAction.jsx';
import UserActionModal from './UserActionModal.jsx';
import UserAvatar from './UserAvatar.jsx';
import { useRowFocus } from './useRowFocus.js';
import { useTableData } from './useTableData.js';

// Чотири зміни, які адміністратор робить з користувачем: кнопка в таблиці (іконка, колір,
// підказка), вікно підтвердження з наслідком і повідомлення після успіху. Тексти без роду,
// бо стать користувача невідома. slot — місце кнопки в рядку: роль і блокування міняються
// на протилежну дію на тому самому місці, тож кнопка (і фокус на ній) лишається тією самою
const USER_ACTIONS = {
  grantAdmin: {
    slot: 'role',
    icon: 'shield',
    tone: 'default',
    label: 'Зробити адміністратором',
    title: 'Зробити адміністратором?',
    text: (name) =>
      `${name} отримає доступ до адмін-панелі: модерації рецептів, керування користувачами й довідниками.`,
    confirm: 'Зробити адміністратором',
    variant: 'success',
    patch: { role: ROLES.ADMIN },
    done: (name) => `${name} тепер адміністратор`,
  },
  revokeAdmin: {
    slot: 'role',
    icon: 'shield',
    tone: 'default',
    label: 'Забрати права адміністратора',
    title: 'Забрати права адміністратора?',
    text: (name) =>
      `${name} втратить доступ до адмін-панелі й далі матиме роль «Користувач». Рецепти й оцінки залишаться.`,
    confirm: 'Забрати права',
    variant: 'danger',
    patch: { role: ROLES.USER },
    done: (name) => `${name} більше не адміністратор`,
  },
  block: {
    slot: 'block',
    icon: 'lock',
    tone: 'danger',
    label: 'Заблокувати',
    title: 'Заблокувати користувача?',
    text: (name) =>
      `${name} не зможе увійти, доки акаунт не розблокують. Поточний вхід теж перестане діяти.`,
    confirm: 'Заблокувати',
    variant: 'danger',
    patch: { isBlocked: true },
    done: (name) => `Акаунт користувача «${name}» заблоковано`,
  },
  unblock: {
    slot: 'block',
    icon: 'unlock',
    tone: 'success',
    label: 'Розблокувати',
    title: 'Розблокувати користувача?',
    text: (name) => `${name} знову зможе входити, додавати рецепти й ставити оцінки.`,
    confirm: 'Розблокувати',
    variant: 'success',
    patch: { isBlocked: false },
    done: (name) => `Акаунт користувача «${name}» розблоковано`,
  },
};

const USER_WORDS = ['користувач', 'користувачі', 'користувачів'];

const COLUMNS = [
  {
    key: 'user',
    header: 'Користувач',
    primary: true,
    cell: (user) => (
      <span className="flex items-center gap-3">
        <UserAvatar user={user} />
        <span className="min-w-0 leading-tight">{user.name}</span>
      </span>
    ),
  },
  {
    key: 'email',
    header: 'Email',
    className: '[overflow-wrap:anywhere]',
    cell: (user) => user.email,
  },
  { key: 'role', header: 'Роль', cell: (user) => <RoleBadge role={user.role} /> },
  {
    key: 'state',
    header: 'Стан',
    cell: (user) =>
      user.isBlocked ? (
        <Badge tone="coral">Заблоковано</Badge>
      ) : (
        <Badge tone="lime">Активний</Badge>
      ),
  },
  { key: 'created', header: 'Зареєстровано', cell: (user) => formatDate(user.createdAt) },
];

// Вкладка «Користувачі»: пошук за ім’ям чи email, роль і блокування з підтвердженням.
// Власний рядок адміністратора не змінюється: кнопки вимкнені й поруч позначка «це ви»
// (сервер так само відповідає 409). onChange — після кожної зміни, щоб оновилася статистика
export default function UsersTab({ onChange }) {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  // Ключ форми пошуку: зміна створює форму заново й очищає поле (кнопка «Показати всіх»)
  const [searchKey, setSearchKey] = useState(0);
  const [pending, setPending] = useState(null);

  const loadUsers = useCallback(
    (signal) => getAdminUsers({ q: query, page }, { signal }),
    [query, page],
  );
  const { data, current, loading, error, reload } = useTableData(loadUsers);
  const { tableRef, headingRef, focusAfterReload, focusHeadingAfterReload } = useRowFocus(loading);

  function retry() {
    focusHeadingAfterReload();
    reload();
  }

  function search(nextQuery) {
    setQuery(nextQuery);
    setPage(1);
  }

  function showAll() {
    focusHeadingAfterReload();
    search('');
    setSearchKey((key) => key + 1);
  }

  function handleDone(user, action) {
    setPending(null);
    toast.success(action.done(user.name));
    focusAfterReload(user.id, action.slot);
    reload();
    onChange();
  }

  function renderActions(user) {
    const self = user.id === currentUser.id;
    const roleAction =
      user.role === ROLES.ADMIN ? USER_ACTIONS.revokeAdmin : USER_ACTIONS.grantAdmin;
    const blockAction = user.isBlocked ? USER_ACTIONS.unblock : USER_ACTIONS.block;
    return (
      <>
        {self && (
          <span className="mr-1 font-hand text-[1.35rem] leading-none font-bold">це ви</span>
        )}
        {[roleAction, blockAction].map((action) => (
          <IconAction
            key={action.slot}
            action={action.slot}
            icon={action.icon}
            tone={action.tone}
            label={action.label}
            disabled={self}
            onClick={() => setPending({ user, action })}
          />
        ))}
      </>
    );
  }

  const empty = (
    <EmptyState
      icon="people"
      tone="sky"
      headingLevel={3}
      title="Нікого не знайдено"
      text={query ? `Нікого не знайшли за запитом «${query}».` : 'Користувачів поки немає.'}
      note={query ? 'спробуйте частину імені або пошти' : undefined}
      action={query ? <Button onClick={showAll}>Показати всіх</Button> : undefined}
    />
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-[clamp(1.45rem,2.4vw,1.9rem)] focus:outline-none"
          >
            Користувачі
          </h2>
          <p className="mt-1.5 -rotate-1 font-hand text-[1.4rem] leading-none font-bold">
            ролі та блокування
          </p>
        </div>
        {data && (
          <p className="font-display text-[1.02rem] font-extrabold">
            {formatNumber(data.total, 0)} {pluralize(data.total, USER_WORDS)}
          </p>
        )}
      </div>

      <div className="mb-6">
        <SearchForm
          key={searchKey}
          size="md"
          label="Пошук користувача"
          placeholder="Ім’я або email…"
          buttonLabel="Знайти"
          onSearch={search}
          className="w-full max-w-[520px]"
        />
      </div>

      {error ? (
        <ErrorState
          headingLevel={3}
          title="Не вдалося завантажити користувачів"
          message="Перевірте з’єднання та спробуйте ще раз."
          onRetry={retry}
        />
      ) : (
        <AdminTable
          ref={tableRef}
          caption="Користувачі"
          columns={COLUMNS}
          rows={current ? data.items : []}
          loading={loading}
          actions={renderActions}
          empty={empty}
        />
      )}

      {/* Поки вантажиться наступна сторінка, перемикач лишається на місці разом із фокусом */}
      {!error && data?.pages > 1 && (
        <div className="mt-8">
          <Pagination page={page} pages={data.pages} onPageChange={setPage} />
        </div>
      )}

      {pending && (
        <UserActionModal
          user={pending.user}
          action={pending.action}
          onClose={() => setPending(null)}
          onDone={handleDone}
        />
      )}
    </>
  );
}
