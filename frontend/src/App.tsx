import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { AccountPage } from './pages/AccountPage';
import { AuthProvider } from './features/auth/AuthContext';
import { GuestRoute, ProtectedRoute } from './features/auth/RouteGuards';
import { DocumentsPage } from './pages/DocumentsPage';
import { LoginPage } from './pages/LoginPage';
import { PasswordRecoveryPage } from './pages/PasswordRecoveryPage';
import { QuizDetailPage } from './pages/QuizDetailPage';
import { QuizzesListPage } from './pages/QuizzesListPage';
import { RegisterPage } from './pages/RegisterPage';
import { RoadmapDetailPage } from './pages/RoadmapDetailPage';
import { RoadmapsListPage } from './pages/RoadmapsListPage';

const EnglishPage = lazy(() => import('./pages/EnglishPage').then(module => ({ default: module.EnglishPage })));

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/forgot-password" element={<PasswordRecoveryPage key="forgot" />} />
          <Route path="/reset-password" element={<PasswordRecoveryPage key="reset" />} />
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/account" element={<AccountPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/english" element={
                <Suspense fallback={<p>Đang tải bài học…</p>}><EnglishPage /></Suspense>
              } />
              <Route path="/roadmaps" element={<RoadmapsListPage />} />
              <Route path="/roadmaps/:id" element={<RoadmapDetailPage />} />
              <Route path="/quizzes" element={<QuizzesListPage />} />
              <Route path="/quizzes/:id" element={<QuizDetailPage />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/documents" replace />} />
          <Route path="*" element={<Navigate to="/documents" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
