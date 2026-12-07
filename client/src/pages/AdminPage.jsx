import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function AdminPage() {
  useDocumentTitle('Адмін-панель');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Адмін-панель</h1>
    </div>
  );
}
