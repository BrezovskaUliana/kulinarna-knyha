import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function LoginPage() {
  useDocumentTitle('Вхід');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Вхід</h1>
    </div>
  );
}
