import { useState } from 'react';
import { RoleBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import { updateAdminUser } from '../../services/admin.js';
import UserAvatar from './UserAvatar.jsx';

// Підтвердження зміни користувача: картка користувача, наслідок дії й кнопка підтвердження
// кольору дії (небезпечна — коралова). action: { title, text(name), confirm, variant, patch }.
// Будь-яку помилку (зокрема 409, коли адміністратор змінює себе) показує саме вікно.
// onDone(user, action) — зміну збережено, вікно можна закривати
export default function UserActionModal({ user, action, onClose, onDone }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function confirm() {
    setSubmitting(true);
    setError(null);
    try {
      await updateAdminUser(user.id, action.patch);
      onDone(user, action);
    } catch (updateError) {
      setError(updateError.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={action.title}
      error={error}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          {/* «Зробити адміністратором» (314px) ширша за вікно на телефоні: там кнопка стискається,
              і підпис переноситься на другий рядок */}
          <Button
            variant={action.variant}
            loading={submitting}
            onClick={confirm}
            className="max-sm:shrink max-sm:text-center max-sm:leading-[1.2] max-sm:whitespace-normal"
          >
            {action.confirm}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3 rounded-tile border-3 border-ink bg-white p-3 shadow-xs">
        <UserAvatar user={user} />
        <div className="min-w-0 flex-1">
          <p className="font-display leading-tight font-extrabold">{user.name}</p>
          <p className="text-sm text-ink-soft [overflow-wrap:anywhere]">{user.email}</p>
        </div>
        <RoleBadge role={user.role} />
      </div>
      <p className="mt-4">{action.text(user.name)}</p>
    </Modal>
  );
}
