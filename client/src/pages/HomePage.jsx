import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function HomePage() {
  useDocumentTitle('');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Електронна кулінарна книга</h1>
    </div>
  );
}
