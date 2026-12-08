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
  { to: '/teacher/rooms', label: 'Комнаты экзамена', icon: DoorOpen },
  { to: '/teacher/tickets', label: 'Банк билетов', icon: BookOpen },
  { to: '/teacher/students', label: 'Группы и студенты', icon: Users },
  { to: '/teacher/analytics', label: 'Аналитика', icon: ChartColumn },
  { to: '/teacher/settings', label: 'Настройки', icon: Settings },
];

export function TeacherLayout() {
  const { state, activeRoom, resetDemo } = useApp();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand to="/teacher" />
        <nav className="nav-group" aria-label="Основная навигация">
          <div className="nav-label">Рабочее пространство</div>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              title={item.label}
            >
              <item.icon size={19} strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <nav className="nav-group" aria-label="Система">
          <div className="nav-label">Система</div>
          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            title="Администрирование"
          >
            <ShieldCheck size={19} strokeWidth={1.8} />
            <span>Администрирование</span>
          </NavLink>
          <Link to="/student" className="nav-item" title="Открыть интерфейс студента">
            <GraduationCap size={19} strokeWidth={1.8} />
            <span>Интерфейс студента</span>
          </Link>
        </nav>
        <div className="sidebar-foot">
          <div className="teacher-chip">
            <Avatar name={state.teacher.name} />
            <div className="chip-text grow">
              <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>{state.teacher.name}</div>
              <div style={{ color: '#8ea4cb', fontSize: 11 }}>Преподаватель</div>
            </div>
          </div>
          <button
            type="button"
            className="nav-item"
            onClick={resetDemo}
            style={{ width: '100%', border: 0, background: 'transparent' }}
            title="Сбросить демо-данные"
          >
            <RotateCcw size={18} strokeWidth={1.8} />
            <span className="reset-label">Сбросить демо</span>
          </button>
          <Link to="/" className="nav-item" title="Выйти">
            <LogOut size={18} strokeWidth={1.8} />
            <span>Выйти</span>
          </Link>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="row">
            <span className="topbar-title">Панель преподавателя</span>
            <span className="topbar-crumb">/</span>
            <span className="topbar-crumb">демо-режим</span>
          </div>
          <div className="row">
            {activeRoom && (
              <Link to={`/teacher/rooms/${activeRoom.id}`} className="badge badge-blue badge-plain" style={{ height: 32, textDecoration: 'none' }}>
                Активная комната · <span className="mono">{activeRoom.code}</span>
              </Link>
            )}
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Уведомления" style={{ position: 'relative' }}>
              <Bell size={18} />
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 7,
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: 'var(--red)',
                }}
              />
            </button>
            <Avatar name={state.teacher.name} />
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
