import { Navigate, useLocation } from 'react-router';
import Button from './ui/Button.jsx';
import ErrorState from './ui/ErrorState.jsx';
import Spinner from './ui/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();

  if (loading) {
    return (
      <div className="page-container flex justify-center py-16">
        <Spinner label="Перевіряємо вхід…" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page-container py-16">
        <ErrorState
          title="Доступ заборонено"
          message="У вас недостатньо прав для перегляду цієї сторінки."
          action={
            <Button variant="primary" iconAfter="arrow" to="/">
              На головну
            </Button>
          }
        />
      </div>
    );
  }

  return children;
}
