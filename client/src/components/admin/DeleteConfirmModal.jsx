import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';

// Підтвердження видалення запису довідника: назва в заголовку, наслідок (children) і коралова
// кнопка. remove() — сам запит на видалення. Якщо сервер відмовив, вікно лишається відкритим
// і показує причину: для коду inUse.code (запис ще використовується) — зрозуміліший текст
// inUse.message, для решти — повідомлення сервера. onDeleted() — запис видалено
export default function DeleteConfirmModal({ name, children, remove, inUse, onClose, onDeleted }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function confirm() {
    setSubmitting(true);
    setError(null);
    try {
      await remove();
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.code === inUse?.code ? inUse.message : deleteError.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      size="sm"
      onClose={onClose}
      title={`Видалити «${name}»?`}
      error={error}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button variant="danger" loading={submitting} onClick={confirm}>
            Видалити
          </Button>
        </>
      }
    >
      <p>{children}</p>
    </Modal>
  );
}
