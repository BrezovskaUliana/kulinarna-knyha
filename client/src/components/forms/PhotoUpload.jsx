import { useEffect, useRef, useState } from 'react';
import { CircleExclamationPoint } from 'lucide-react';
import { uploadImage } from '../../services/uploads.js';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import FormField from '../ui/FormField.jsx';
import Spinner from '../ui/Spinner.jsx';

// Ті самі обмеження, що й на сервері (server/src/middleware/upload.js)
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

const TYPE_ERROR = 'Підійде лише фото у форматі JPEG, PNG або WebP';
const SIZE_ERROR = 'Файл завеликий: до 5 МБ';

// Коди помилок сервера (400), для яких показуємо ті самі зрозумілі повідомлення
const SERVER_ERRORS = {
  UNSUPPORTED_FILE_TYPE: TYPE_ERROR,
  LIMIT_FILE_SIZE: SIZE_ERROR,
  FILE_REQUIRED: 'Оберіть файл із фото',
};

// Зона без фото й зона під час завантаження: велика картка з товстим контуром
const ZONE =
  'flex w-full flex-col items-center justify-center gap-3 rounded-card border-3 px-6 py-10 text-center text-ink max-sm:px-4 max-sm:py-8';

// Перевірка файлу до відправлення: null, якщо файл підходить, інакше текст помилки
function checkFile(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) return TYPE_ERROR;
  if (file.size > MAX_SIZE) return SIZE_ERROR;
  return null;
}

// Фото страви для форми рецепта. Без фото — зона з пунктирним контуром: клік, Enter чи пробіл
// відкривають вибір файлу, файл можна й перетягнути. Файл перевіряється тут і одразу
// завантажується на сервер; value — адреса фото (/uploads/…) або null, onChange(url | null).
// З фото — нахилений поляроїд зі скотчем і кнопки «Замінити фото» та «Прибрати фото».
// onUploadingChange(true/false) — щоб форма не надсилалася, поки фото ще вантажиться
export default function PhotoUpload({ id, value = null, onChange, onUploadingChange, error }) {
  const [uploading, setUploading] = useState(false);
  // Власна помилка: файл не пройшов перевірку або сервер його не прийняв
  const [fileError, setFileError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);
  // Головна кнопка поля: зона вибору або «Замінити фото»
  const mainRef = useRef(null);
  const restoreFocus = useRef(false);

  // Кнопка з фокусом зникла (фото завантажено чи прибрано, на час завантаження зону замінив
  // індикатор), і фокус упав на body: повертаємо його на головну кнопку, щоб клавіатура
  // не губила місце
  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    if (document.activeElement === document.body) mainRef.current?.focus();
  });

  async function upload(file) {
    const problem = checkFile(file);
    setFileError(problem);
    if (problem) return;

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const { url } = await uploadImage(file);
      onChange(url);
    } catch (uploadError) {
      setFileError(
        SERVER_ERRORS[uploadError.code] ?? (uploadError.message || 'Не вдалося завантажити фото'),
      );
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      restoreFocus.current = true;
    }
  }

  function handleFileChange(event) {
    const file = event.target.files[0];
    // Очищаємо вибір, щоб той самий файл можна було обрати ще раз (наприклад, після «Прибрати»)
    event.target.value = '';
    if (file) upload(file);
  }

  // Підсвічуємо зону лише тоді, коли тягнуть саме файл
  function handleDragOver(event) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setDragOver(true);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) upload(file);
  }

  function remove() {
    setFileError(null);
    restoreFocus.current = true;
    onChange(null);
  }

  const shownError = fileError ?? error;

  let zoneState = 'border-dashed border-ink bg-white hover:bg-lemon/25';
  if (dragOver) zoneState = 'border-solid border-ink bg-lemon';
  else if (shownError) zoneState = 'border-dashed border-coral bg-coral/10';

  return (
    <FormField id={id} label="Фото страви">
      {(fieldProps) => {
        const errorId = `${fieldProps.id}-error`;
        const describedBy = shownError ? errorId : undefined;

        let content;
        if (uploading) {
          content = (
            <div className={`${ZONE} cursor-progress border-dashed border-ink bg-white`}>
              <Spinner size="lg" label="Завантажуємо фото…" />
              {/* Те саме вже чують програми зчитування з мітки індикатора */}
              <span aria-hidden="true" className="font-display text-lg leading-tight font-bold">
                Завантажуємо фото…
              </span>
            </div>
          );
        } else if (value) {
          content = (
            <div className="flex flex-col items-start gap-5">
              {/* Поляроїд нахилений на −1,5° і вирівнюється під курсором. Нове фото можна
                  перетягнути й просто на нього: воно замінить старе */}
              <div
                style={{ '--tilt': '-1.5deg' }}
                onDragEnter={handleDragOver}
                onDragOver={handleDragOver}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`tilt relative mt-5 w-full max-w-sm rounded-tag border-3 border-ink p-3 pb-10 shadow-md transition-[rotate] duration-150 *:pointer-events-none hover:rotate-0 max-sm:p-2 max-sm:pb-8 ${dragOver ? 'bg-lemon' : 'bg-white'}`}
              >
                <Tape tone="lemon" className="-top-4 left-1/2 -translate-x-1/2 -rotate-4" />
                <img
                  src={value}
                  alt="Фото страви"
                  decoding="async"
                  className="block aspect-[4/3] w-full rounded-[6px] border-[2.5px] border-ink bg-paper object-cover"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  ref={mainRef}
                  onClick={() => inputRef.current.click()}
                  aria-describedby={describedBy}
                >
                  Замінити фото
                </Button>
                <Button variant="danger" icon="close" onClick={remove}>
                  Прибрати фото
                </Button>
              </div>
            </div>
          );
        } else {
          // Внутрішні елементи не ловлять подій миші: інакше перехід курсора з файлом через
          // текст чи іконку давав би dragleave, і підсвічування блимало б
          content = (
            <button
              ref={mainRef}
              type="button"
              onClick={() => inputRef.current.click()}
              onDragEnter={handleDragOver}
              onDragOver={handleDragOver}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              aria-describedby={describedBy}
              className={`${ZONE} ${zoneState} cursor-pointer *:pointer-events-none`}
            >
              <span className="grid size-16 -rotate-6 place-items-center rounded-full border-3 border-ink bg-lemon shadow-sm">
                <Icon name="plus" className="size-8" />
              </span>
              <span className="font-display text-lg leading-tight font-bold">
                Додай фото страви
              </span>
              <span className="font-hand text-[1.4rem] leading-tight font-bold text-ink-soft">
                перетягни сюди або клацни: JPEG, PNG чи WebP до 5&nbsp;МБ
              </span>
            </button>
          );
        }

        return (
          <>
            {content}
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_TYPES.join(',')}
              hidden
              disabled={uploading}
              onChange={handleFileChange}
              id={fieldProps.id}
            />
            {/* Помилку малюємо так само, як FormField, але в живій області: вона з’являється
                після перевірки чи завантаження, і програма зчитування має її оголосити */}
            <div role="alert">
              {shownError && (
                <p id={errorId} className="flex items-start gap-1.5 text-sm font-semibold text-ink">
                  <CircleExclamationPoint
                    strokeWidth={2.5}
                    className="mt-px size-4 shrink-0 fill-coral text-ink"
                  />
                  {shownError}
                </p>
              )}
            </div>
          </>
        );
      }}
    </FormField>
  );
}
