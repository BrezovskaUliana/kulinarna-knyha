import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function CatalogPage() {
  useDocumentTitle('Каталог рецептів');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Каталог рецептів</h1>
    </div>
  );
}
