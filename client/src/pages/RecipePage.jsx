import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function RecipePage() {
  useDocumentTitle('Рецепт');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Рецепт</h1>
    </div>
  );
}
