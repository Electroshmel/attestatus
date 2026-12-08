import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CircleCheckBig,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Brand } from '../components/Brand';
import { Badge } from '../components/ui';

export function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState<'teacher' | 'admin'>('teacher');
  const [email, setEmail] = useState('e.petrova@university.ru');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);

  const isAdmin = role === 'admin';

  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      sessionStorage.setItem('attestatus.session', JSON.stringify({ role, email, at: Date.now() }));
    } catch {
      // ignore storage errors in demo
    }
    navigate(isAdmin ? '/admin' : '/teacher');
  }

  function switchRole(next: 'teacher' | 'admin') {
    setRole(next);
    setEmail(next === 'admin' ? 'admin@university.ru' : 'e.petrova@university.ru');
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Brand to="/" />
        <div className="auth-quote">
          <Badge tone="lime">Демо-прототип</Badge>
          <h2 style={{ marginTop: 16 }}>
            Один экзамен —
            <br />
            два интерфейса.
          </h2>
          <p>
            Панель преподавателя для Desktop и мобильный сценарий студента. Комната, очередь,
            распознавание и финальная оценка — в одном потоке.
          </p>
          <div className="auth-points">
            <div className="auth-point">
              <CircleCheckBig size={16} />
              <span>Вход в комнату по 6-значному PIN или QR-коду</span>
            </div>
            <div className="auth-point">
              <CircleCheckBig size={16} />
              <span>Фото конспекта и аудиозапись ответа в одном сценарии</span>
            </div>
            <div className="auth-point">
              <CircleCheckBig size={16} />
              <span>Предварительная оценка и структурированный отчёт для преподавателя</span>
            </div>
          </div>
        </div>
        <div className="small" style={{ color: '#7f96c2' }}>
          Атестатус · веб-система ассистирования экзамена
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-box">
          <div className="row" style={{ marginBottom: 22 }}>
            <span className="brand-mark" style={{ width: 40, height: 40 }}>
              А
            </span>
            <div>
              <div className="semibold">Атестатус</div>
              <div className="tiny muted">вход в систему</div>
            </div>
          </div>

          <h1>{isAdmin ? 'Вход для администратора' : 'Вход для преподавателя'}</h1>
          <p className="sub">
            {isAdmin
              ? 'Управление пользователями и состоянием сервисов.'
              : 'Личный кабинет, комнаты экзамена и результаты.'}
          </p>

          <div className="auth-switch" role="tablist" aria-label="Роль">
            <button
              type="button"
              className={role === 'teacher' ? 'active' : ''}
              onClick={() => switchRole('teacher')}
            >
              Преподаватель
            </button>
            <button
              type="button"
              className={role === 'admin' ? 'active' : ''}
              onClick={() => switchRole('admin')}
            >
              Администратор
            </button>
          </div>

          <form className="stack" onSubmit={submit}>
            <label className="field">
              <span className="label">E-mail</span>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={17}
                  style={{ position: 'absolute', left: 13, top: 13, color: 'var(--muted-2)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 40 }}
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
                  size={17}
                  style={{ position: 'absolute', left: 13, top: 13, color: 'var(--muted-2)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 40, paddingRight: 42 }}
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
                    right: 6,
                    top: 6,
                    width: 32,
                    height: 32,
                    border: 0,
                    background: 'transparent',
                    color: 'var(--muted)',
                    borderRadius: 8,
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 4 }}>
              Войти
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-links">
            <span className="muted">Нет аккаунта?</span>
            <a href="#demo" onClick={(event) => event.preventDefault()}>
              Запросить доступ
            </a>
          </div>

          <div className="note auth-demo">
            <KeyRound size={17} style={{ flex: 'none', marginTop: 1 }} />
            <div>
              Пароль не проверяется: это фронтенд-прототип. Нажмите «Войти», чтобы открыть
              панель. {isAdmin ? 'Админка' : 'Панель'} уже наполнена демо-данными.
            </div>
          </div>

          <div className="row" style={{ marginTop: 18, gap: 8 }}>
            <Link to="/student" className="btn btn-ghost btn-sm">
              <GraduationCap size={15} />
              Я студент
            </Link>
            <Link to="/admin" className="btn btn-ghost btn-sm">
              <ShieldCheck size={15} />
              Админка
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
