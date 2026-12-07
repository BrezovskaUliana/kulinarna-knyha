import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function WhatToCookPage() {
  useDocumentTitle('Що приготувати');

  return (
    <div className="page-container py-10 md:py-14">
      <h1 className="page-title">Що приготувати</h1>
    </div>
  );
}
