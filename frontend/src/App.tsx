import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { AuthProvider } from './features/auth/AuthContext';
import { GuestRoute, ProtectedRoute } from './features/auth/RouteGuards';
import { DocumentsPage } from './pages/DocumentsPage';
import { LoginPage } from './pages/LoginPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { RegisterPage } from './pages/RegisterPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/documents" element={<DocumentsPage />} />
              <Route
                path="/roadmaps"
                element={
                  <PlaceholderPage
                    title="Lộ trình học tập"
                    description="Tính năng sinh và theo dõi tiến độ lộ trình học sẽ được triển khai ở Phase 3."
                  />
                }
              />
              <Route
                path="/roadmaps/:id"
                element={
                  <PlaceholderPage
                    title="Chi tiết lộ trình học"
                    description="Trang chi tiết lộ trình theo từng chương sẽ được triển khai ở Phase 3."
                  />
                }
              />
              <Route
                path="/quizzes"
                element={
                  <PlaceholderPage
                    title="Bài thi trắc nghiệm"
                    description="Tính năng sinh đề trắc nghiệm, chấm điểm có giải thích và xuất PDF/Word sẽ được triển khai ở Phase 4."
                  />
                }
              />
              <Route
                path="/quizzes/:id"
                element={
                  <PlaceholderPage
                    title="Làm bài trắc nghiệm"
                    description="Giao diện làm bài và chấm điểm sẽ được triển khai ở Phase 4."
                  />
                }
              />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/documents" replace />} />
          <Route path="*" element={<Navigate to="/documents" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
