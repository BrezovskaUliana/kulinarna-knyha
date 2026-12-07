import { useContext } from 'react';
import { ShoppingDraftContext } from '../context/ShoppingDraftContext.jsx';

export function useShoppingDraft() {
  const context = useContext(ShoppingDraftContext);
  if (!context) {
    throw new Error('useShoppingDraft потрібно викликати всередині ShoppingDraftProvider');
  }
  return context;
}
