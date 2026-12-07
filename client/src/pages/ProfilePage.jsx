import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function ProfilePage() {
  useDocumentTitle('Профіль');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Профіль</h1>
    </div>
  );
}
