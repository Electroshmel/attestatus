import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './store/AppStore';
import { Toasts } from './components/ui';
import { TeacherLayout } from './components/TeacherLayout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { StudentFlow } from './pages/StudentFlow';
import { Admin } from './pages/Admin';
import { Dashboard } from './pages/teacher/Dashboard';
import { Rooms } from './pages/teacher/Rooms';
import { RoomDetail } from './pages/teacher/RoomDetail';
import { Review } from './pages/teacher/Review';
import { Tickets } from './pages/teacher/Tickets';
import { Students } from './pages/teacher/Students';
import { Analytics } from './pages/teacher/Analytics';
import { Settings } from './pages/teacher/Settings';

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);
  return null;
}

function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div className="card card-pad" style={{ maxWidth: 420, textAlign: 'center' }}>
        <div className="brand-mark" style={{ margin: '0 auto 14px' }}>
          А
        </div>
        <h1 style={{ fontSize: 24 }}>Страница не найдена</h1>
        <p className="muted small" style={{ margin: '8px 0 18px' }}>
          Такого раздела в прототипе нет.
        </p>
        <Link to="/" className="btn btn-primary">
          На главную
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/student" element={<StudentFlow />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/:roomId" element={<RoomDetail />} />
          <Route path="rooms/:roomId/review/:entryId" element={<Review />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="students" element={<Students />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="/teacher/login" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toasts />
    </AppProvider>
  );
}
