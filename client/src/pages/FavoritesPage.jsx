import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function FavoritesPage() {
  useDocumentTitle('Обране');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Обране</h1>
    </div>
  );
}
