const API_BASE = '/api';

const STATUS_MESSAGES = {
  401: 'Потрібно увійти в акаунт',
  403: 'Недостатньо прав',
  404: 'Не знайдено',
  429: 'Забагато запитів, спробуйте пізніше',
};

function messageByStatus(status) {
  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  return status >= 500 ? 'Помилка сервера, спробуйте пізніше' : 'Запит не вдався';
}

export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function buildUrl(path, query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    const text = Array.isArray(value) ? value.join(',') : value;
    if (text === undefined || text === null || text === '') continue;
    params.set(key, String(text));
  }
  const queryString = params.toString();
  return `${API_BASE}${path}${queryString ? `?${queryString}` : ''}`;
}

// Повертає null, якщо тіла немає (204 або 201 без вмісту), розібраний JSON
// або undefined, якщо тіло є, але це не коректний JSON (наприклад, HTML-сторінка)
async function readBody(res) {
  let text;
  try {
    text = await res.text();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return undefined;
  }
  if (text === '') return null;
  if (!res.headers.get('Content-Type')?.includes('application/json')) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function request(method, path, { query, body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: payload,
      credentials: 'same-origin',
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Не вдалося з’єднатися із сервером',
    });
  }

  const data = await readBody(res);
  if (!res.ok) {
    if (data?.error) {
      throw new ApiError({ ...data.error, status: data.error.status ?? res.status });
    }
    throw new ApiError({
      status: res.status,
      code: 'HTTP_ERROR',
      message: messageByStatus(res.status),
    });
  }
  if (data === undefined) {
    throw new ApiError({
      status: res.status,
      code: 'INVALID_RESPONSE',
      message: 'Сервер повернув неочікувану відповідь',
    });
  }
  return data;
}

export const api = {
  get: (path, query, options) => request('GET', path, { query, ...options }),
  post: (path, body, options) => request('POST', path, { body, ...options }),
  put: (path, body, options) => request('PUT', path, { body, ...options }),
  patch: (path, body, options) => request('PATCH', path, { body, ...options }),
  delete: (path, options) => request('DELETE', path, { ...options }),
};
