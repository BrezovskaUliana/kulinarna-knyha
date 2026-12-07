import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function ShoppingListPage() {
  useDocumentTitle('Список покупок');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Список покупок</h1>
    </div>
  );
}
