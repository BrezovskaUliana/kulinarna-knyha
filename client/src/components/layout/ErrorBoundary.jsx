import { Component } from 'react';

// Межа помилок: якщо вкладений компонент падає під час рендерингу (зокрема не завантажився код
// сторінки після оновлення сайту), показує `fallback` замість того, щоб React прибрав увесь застосунок.
// Функціональні компоненти так не вміють, тому це клас
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // Коли змінюється `resetKey` (адреса сторінки), знову показуємо вміст. Скидаємо лише ту
  // помилку, що була ще до цього оновлення; спійману під час того самого переходу лишаємо
  componentDidUpdate(prevProps, prevState) {
    if (prevState.hasError && this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
