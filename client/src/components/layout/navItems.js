import { BookOpen, CookingPot, Heart, ShoppingBasket } from 'lucide-react';

// Пункти основної навігації — спільні для шапки, мобільного меню й підвалу
export const MAIN_NAV = [
  { to: '/recipes', label: 'Каталог', icon: BookOpen },
  { to: '/what-to-cook', label: 'Що приготувати', icon: CookingPot },
  { to: '/favorites', label: 'Обране', icon: Heart },
  { to: '/shopping-list', label: 'Список покупок', icon: ShoppingBasket, showDraftCount: true },
];
