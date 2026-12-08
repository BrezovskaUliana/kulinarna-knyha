import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import { ShoppingDraftProvider } from './context/ShoppingDraftContext.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const CatalogPage = lazy(() => import('./pages/CatalogPage.jsx'));
const RecipePage = lazy(() => import('./pages/RecipePage.jsx'));
const RecipeFormPage = lazy(() => import('./pages/RecipeFormPage.jsx'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage.jsx'));
const ShoppingListPage = lazy(() => import('./pages/ShoppingListPage.jsx'));
const WhatToCookPage = lazy(() => import('./pages/WhatToCookPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ShoppingDraftProvider>
          <ToastProvider>
            <FavoritesProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="recipes" element={<CatalogPage />} />
                  <Route
                    path="recipes/new"
                    element={
                      <ProtectedRoute>
                        <RecipeFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="recipes/:slug" element={<RecipePage />} />
                  <Route
                    path="recipes/:slug/edit"
                    element={
                      <ProtectedRoute>
                        <RecipeFormPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="favorites"
                    element={
                      <ProtectedRoute>
                        <FavoritesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="shopping-list" element={<ShoppingListPage />} />
                  <Route path="what-to-cook" element={<WhatToCookPage />} />
                  <Route
                    path="profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="login" element={<LoginPage />} />
                  <Route path="register" element={<RegisterPage />} />
                  <Route
                    path="admin"
                    element={
                      <ProtectedRoute roles={['ADMIN']}>
                        <AdminPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </FavoritesProvider>
          </ToastProvider>
        </ShoppingDraftProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
