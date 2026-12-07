import { useParams } from 'react-router';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function RecipeFormPage() {
  const { slug } = useParams();
  const title = slug ? 'Редагування рецепта' : 'Новий рецепт';
  useDocumentTitle(title);

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">{title}</h1>
    </div>
  );
}
