import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  ChartColumn,
  CircleCheckBig,
  GraduationCap,
  KeyRound,
  Mic,
  QrCode,
  ScanText,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Brand } from '../components/Brand';

const features = [
  { icon: QrCode, title: 'Комната за минуту', text: 'PIN-код и QR для входа студентов' },
  { icon: UserRound, title: 'Очередь и модерация', text: 'Подтверждение входа и проверка фото' },
  { icon: ScanText, title: 'Распознавание и сверка', text: 'Текст, аудио и эталонный билет' },
  { icon: ChartColumn, title: 'Аналитика и Excel', text: 'Оценки по группе, студенту и билету' },
];

export function Landing() {
  return (
    <div className="landing">
      <div className="landing-inner">
        <header className="landing-nav">
          <Brand to="/" />
          <nav className="row" style={{ gap: 20 }}>
            <a href="#roles" style={{ color: '#b9c8e4', fontSize: 13, fontWeight: 600 }}>
              Роли
            </a>
            <a href="#features" style={{ color: '#b9c8e4', fontSize: 13, fontWeight: 600 }}>
              Возможности
            </a>
            <Link to="/login" className="btn btn-ghost btn-sm" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.25)' }}>
              Войти
            </Link>
          </nav>
        </header>

        <section className="hero">
          <div>
            <span className="eyebrow">Демо-прототип · UI с моками</span>
            <h1>
              Экзамен под контролем.
              <br />
              Проверка — <span className="accent">на ассистенте.</span>
            </h1>
            <p className="hero-lead">
              Преподаватель создаёт комнату, студент входит по PIN, загружает фото конспекта и
              записывает устный ответ. Система распознаёт материалы, сверяет их с билетом и готовит
              предварительную оценку. Финальное решение остаётся за преподавателем.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-lg" style={{ background: 'var(--lime)', color: '#173300' }}>
                Открыть панель преподавателя
                <ArrowRight size={18} />
              </Link>
              <Link to="/student" className="btn btn-lg" style={{ background: 'rgba(255,255,255,.08)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}>
                Пройти как студент
              </Link>
            </div>
            <div className="hero-meta">
              <div>
                <strong>6 цифр</strong>
                <span>вход студента по PIN</span>
              </div>
              <div>
                <strong>до 10 фото</strong>
                <span>форматы jpg и png</span>
              </div>
              <div>
                <strong>Desktop + Mobile</strong>
                <span>два отдельных интерфейса</span>
              </div>
            </div>
          </div>

          <div className="role-cards" id="roles">
            <Link to="/login" className="role-card">
              <span className="role-icon">
                <UserRound size={22} />
              </span>
              <h3>Преподаватель</h3>
              <p>
                Комнаты, банк билетов, очередь, проверка работ, финальная оценка и аналитика по
                группе.
              </p>
              <span className="go">
                Открыть панель <ArrowRight size={14} />
              </span>
            </Link>
            <Link to="/student" className="role-card">
              <span className="role-icon">
                <GraduationCap size={22} />
              </span>
              <h3>Студент</h3>
              <p>
                Вход по коду комнаты, ФИО и номеру билета, загрузка фотографий и запись устного
                ответа.
              </p>
              <span className="go">
                Пройти демо <ArrowRight size={14} />
              </span>
            </Link>
            <Link to="/admin" className="role-card">
              <span className="role-icon">
                <ShieldCheck size={22} />
              </span>
              <h3>Администратор</h3>
              <p>
                Пользователи, комнаты и состояние сервисов. Полный спектр возможностей
                преподавателя.
              </p>
              <span className="go">
                Открыть админку <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </section>

        <section className="landing-strip" id="features">
          {features.map((feature) => (
            <div className="strip-item" key={feature.title}>
              <b>
                <feature.icon size={15} style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--lime)' }} />
                {feature.title}
              </b>
              {feature.text}
            </div>
          ))}
        </section>

        <div className="row-wrap" style={{ marginTop: 34, gap: 26 }}>
          <span className="row" style={{ gap: 8, color: '#aebfe0', fontSize: 13 }}>
            <KeyRound size={15} style={{ color: 'var(--lime)' }} /> Вход по PIN и QR
          </span>
          <span className="row" style={{ gap: 8, color: '#aebfe0', fontSize: 13 }}>
            <Camera size={15} style={{ color: 'var(--lime)' }} /> Фото конспекта, до 10 листов
          </span>
          <span className="row" style={{ gap: 8, color: '#aebfe0', fontSize: 13 }}>
            <Mic size={15} style={{ color: 'var(--lime)' }} /> Запись устного ответа
          </span>
          <span className="row" style={{ gap: 8, color: '#aebfe0', fontSize: 13 }}>
            <CircleCheckBig size={15} style={{ color: 'var(--lime)' }} /> Медиа удаляются после оценки
          </span>
        </div>

        <footer className="landing-foot">
          <span>Атестатус · прототип интерфейса. Данные демонстрационные, сервер не подключён.</span>
          <span>
            Создано по структуре проекта на доске · <a href="#roles">выбрать роль</a>
          </span>
        </footer>
      </div>
    </div>
  );
}
