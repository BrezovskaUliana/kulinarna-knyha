import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function RegisterPage() {
  useDocumentTitle('Реєстрація');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Реєстрація</h1>
    </div>
  );
}
