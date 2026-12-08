// Загальні повідомлення над кнопкою для помилок, що не стосуються одного поля
const FORM_MESSAGES = {
  INVALID_CREDENTIALS: 'Неправильна пошта або пароль',
  USER_BLOCKED: 'Акаунт заблоковано. Зверніться до адміністратора',
};
const TOO_MANY_ATTEMPTS = 'Забагато спроб. Спробуйте трохи пізніше';

// Показує помилку сервера (ApiError) у формі react-hook-form: біля поля, якого вона стосується,
// або загальним повідомленням над кнопкою (root.server). fields — назви полів цієї форми.
// Загальне повідомлення зникає саме під час наступного надсилання форми
export function showServerError(error, setError, fields) {
  if (error.code === 'EMAIL_TAKEN') {
    setError(
      'email',
      { type: 'server', message: 'Ця адреса вже зареєстрована' },
      { shouldFocus: true },
    );
    return;
  }

  // 422: сервер перелічив поля з помилками. Кожне поле отримує першу помилку зі свого шляху,
  // фокус переходить на перше з них. Помилка без поля у формі стає загальним повідомленням
  if (error.status === 422 && error.details?.length) {
    const shown = new Set();
    for (const { path, message } of error.details) {
      if (!fields.includes(path) || shown.has(path)) continue;
      setError(path, { type: 'server', message }, { shouldFocus: shown.size === 0 });
      shown.add(path);
    }
    if (error.details.every(({ path }) => fields.includes(path))) return;
  }

  const message =
    error.status === 429 ? TOO_MANY_ATTEMPTS : (FORM_MESSAGES[error.code] ?? error.message);
  setError('root.server', { type: 'server', message });
}
