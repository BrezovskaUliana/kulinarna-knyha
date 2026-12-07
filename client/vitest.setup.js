import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Після кожного тесту прибираємо відрендерений DOM
afterEach(cleanup);

// jsdom не має window.matchMedia і не вміє відкривати <dialog>, тому для тестів сторінок
// з меню та модальними вікнами додаємо заглушки (у vitest з jsdom window — це globalThis).
// Заглушка matchMedia: жоден медіазапит не збігається, події change не надходять
if (!globalThis.matchMedia) {
  globalThis.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  });
}

// showModal і close лише ставлять і знімають атрибут open; close, як і браузер,
// надсилає подію close, якщо вікно було відкрите
if (!globalThis.HTMLDialogElement.prototype.showModal) {
  globalThis.HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
}
if (!globalThis.HTMLDialogElement.prototype.close) {
  globalThis.HTMLDialogElement.prototype.close = function close() {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
