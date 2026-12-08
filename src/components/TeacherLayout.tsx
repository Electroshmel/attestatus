import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  ChartColumn,
  DoorOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Brand } from './Brand';
import { Avatar } from './ui';
import { useApp } from '../store/AppStore';

const nav = [
  { to: '/teacher', end: true, label: 'Обзор', icon: LayoutDashboard },
  { to: '/teacher/rooms', label: 'Комнаты', icon: DoorOpen },
  { to: '/teacher/tickets', label: 'Билеты', icon: BookOpen },
  { to: '/teacher/students', label: 'Группы', icon: Users },
  { to: '/teacher/analytics', label: 'Аналитика', icon: ChartColumn },
  { to: '/teacher/settings', label: 'Настройки', icon: Settings },
];

export function TeacherLayout() {
  const { state, activeRoom, resetDemo } = useApp();

  return (
    <div className="portal">
      <header className="portal-header">
        <div className="portal-header-inner">
          <Brand to="/teacher" />

          <nav className="portal-nav" aria-label="Основная навигация">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `portal-nav-item${isActive ? ' active' : ''}`}
                title={item.label}
              >
                <item.icon size={16} strokeWidth={1.9} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="portal-actions">
            {activeRoom && (
              <Link
                to={`/teacher/rooms/${activeRoom.id}`}
                className="room-pill"
                title="Активная комната"
              >
                Комната · <span className="mono">{activeRoom.code}</span>
              </Link>
            )}

            <Link to="/student" className="btn btn-ghost btn-sm portal-student" title="Интерфейс студента">
              <GraduationCap size={15} />
              <span>Студент</span>
            </Link>

            <Link to="/admin" className="btn btn-ghost btn-icon" title="Администрирование">
              <ShieldCheck size={17} />
            </Link>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={resetDemo}
              title="Сбросить демо-данные"
              aria-label="Сбросить демо-данные"
            >
              <RotateCcw size={16} />
            </button>

            <button type="button" className="btn btn-ghost btn-icon notif" aria-label="Уведомления">
              <Bell size={17} />
              <span />
            </button>

            <div className="portal-user" title={`${state.teacher.name} · преподаватель`}>
              <div className="portal-user-name">
                <b>{state.teacher.name}</b>
                <span>Преподаватель</span>
              </div>
              <Avatar name={state.teacher.name} />
            </div>

            <Link to="/login" className="btn btn-ghost btn-icon" title="Выйти">
              <LogOut size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
