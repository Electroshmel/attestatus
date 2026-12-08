import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Brand } from '../components/Brand';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@university.ru');
  const [password, setPassword] = useState('312167');
  const [showPassword, setShowPassword] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      sessionStorage.setItem('attestatus.session', JSON.stringify({ role: 'teacher', email, at: Date.now() }));
    } catch {
      // ignore storage errors in demo
    }
    navigate('/teacher');
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Brand />

        <h1>Вход в систему</h1>
        <p className="sub">Выберите роль и войдите в демо-кабинет.</p>

        <div className="auth-role-cards">
          <button
            type="button"
            className="auth-role-card active"
            onClick={() => document.getElementById('login-email')?.focus()}
          >
            <UserRound size={18} />
            <b>Преподаватель</b>
            <span>Панель экзамена</span>
          </button>
          <Link to="/student" className="auth-role-card">
            <GraduationCap size={18} />
            <b>Студент</b>
            <span>Вход по PIN</span>
          </Link>
        </div>

        <form className="stack" onSubmit={submit}>
          <label className="field">
            <span className="label">E-mail</span>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                style={{ position: 'absolute', left: 11, top: 11, color: 'var(--muted-2)' }}
              />
              <input
                id="login-email"
                className="input"
                style={{ paddingLeft: 35 }}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@university.ru"
                autoComplete="username"
                required
              />
            </div>
          </label>

          <label className="field">
            <span className="label">Пароль</span>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{ position: 'absolute', left: 11, top: 11, color: 'var(--muted-2)' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 35, paddingRight: 38 }}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                style={{
                  position: 'absolute',
                  right: 4,
                  top: 4,
                  width: 30,
                  height: 30,
                  border: 0,
                  background: 'transparent',
                  color: 'var(--muted)',
                  borderRadius: 3,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 2 }}>
            Войти как преподаватель
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="auth-links">
          <span className="muted">Нет учётной записи?</span>
          <a href="#request" onClick={(event) => event.preventDefault()}>
            Запросить доступ
          </a>
        </div>

        <div className="note auth-demo">
          <KeyRound size={15} style={{ flex: 'none', marginTop: 1 }} />
          <div>
            Демо-режим: пароль не проверяется. Демо-код: 312167. Нажмите «Войти как
            преподаватель» или выберите «Студент», чтобы открыть нужный интерфейс.
          </div>
        </div>

        <div className="auth-alt">
          <Link to="/admin" className="btn btn-ghost btn-sm">
            <ShieldCheck size={14} />
            Вход администратора
          </Link>
        </div>

        <div className="auth-foot">
          <span>Учебный портал · Атестатус</span>
          <span>Демо-режим · 2026</span>
        </div>
      </div>
    </div>
  );
}
