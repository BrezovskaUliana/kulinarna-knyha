import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Button from '../ui/Button.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import PageSkeleton from './PageSkeleton.jsx';
import SkipLink from './SkipLink.jsx';

// Каркас сторінки на CSS Grid: шапка, вміст, що займає весь вільний простір, і підвал.
// id="top" — ціль кнопки «Нагору» в підвалі. Він стоїть на обгортці, а не на липкій шапці:
// прилиплу шапку браузер вважає вже видимою і до початку сторінки не прокрутив би
export default function Layout() {
  const { pathname } = useLocation();

  // Після переходу на іншу сторінку починаємо з її верху
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div id="top" className="grid min-h-dvh grid-rows-[auto_1fr_auto]">
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="min-w-0 focus:shadow-none focus:outline-none">
        {/* Без ключа: під час переходу поточна сторінка лишається на екрані, доки вантажиться
            код наступної. Повідомлення про помилку зникає, коли користувач іде на іншу адресу */}
        <ErrorBoundary
          resetKey={pathname}
          fallback={
            <div className="page-container py-16">
              <ErrorState
                title="Не вдалося відкрити сторінку"
                message="Можливо, сайт щойно оновився або перервалося з’єднання. Спробуйте перезавантажити сторінку."
                action={
                  <Button onClick={() => window.location.reload()}>Перезавантажити сторінку</Button>
                }
              />
            </div>
          }
        >
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
