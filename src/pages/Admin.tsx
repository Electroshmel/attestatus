import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  DoorOpen,
  HardDrive,
  Server,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Wifi,
} from 'lucide-react';
import { Avatar, Badge, StatCard } from '../components/ui';
import { useApp } from '../store/AppStore';
import { formatDate } from '../data/mock';
import { Brand } from '../components/Brand';

export function Admin() {
  const { state } = useApp();
  const active = state.rooms.filter((room) => room.status === 'active');
  const finished = state.rooms.filter((room) => room.status === 'finished');
  const users = [
    { name: state.teacher.name, email: state.teacher.email, role: 'Преподаватель', tone: 'blue' as const },
    { name: 'Администратор системы', email: 'admin@university.ru', role: 'Админ', tone: 'lime' as const },
    ...state.students.map((student) => ({
      name: student.name,
      email: `student${student.id.replace(/\D/g, '')}@university.ru`,
      role: 'Студент',
      tone: 'gray' as const,
    })),
  ];

  const services = [
    { icon: Server, title: 'Backend API', note: 'REST + real-time', status: 'Демо', tone: 'amber' as const },
    { icon: Database, title: 'PostgreSQL', note: 'основная БД', status: 'Не подключена', tone: 'gray' as const },
    { icon: Sparkles, title: 'ML-модуль', note: 'OCR / ASR / LLM', status: 'Заглушка', tone: 'amber' as const },
    { icon: HardDrive, title: 'Хранилище медиа', note: 'фото и аудио', status: 'Не подключено', tone: 'gray' as const },
    { icon: Wifi, title: 'WebSocket', note: 'статусы в реальном времени', status: 'Не подключён', tone: 'gray' as const },
  ];

  return (
    <div className="admin-page">
      <header className="admin-top">
        <Brand to="/admin" />
        <div className="row">
          <Link to="/teacher" className="btn btn-ghost btn-sm">
            <DoorOpen size={15} />
            В панель преподавателя
          </Link>
          <Link to="/login" className="btn btn-ghost btn-sm">
            Выйти
          </Link>
        </div>
      </header>

      <main className="admin-content">
        <div className="page-head">
          <div>
            <div className="row" style={{ gap: 10 }}>
              <h1>Администрирование</h1>
              <Badge tone="lime" plain>
                <ShieldCheck size={13} /> Суперпользователь
              </Badge>
            </div>
            <p className="page-sub">
              Пользователи, комнаты и состояние сервисов. Демо-данные хранятся локально.
            </p>
          </div>
        </div>

        <div className="stats-grid" style={{ marginBottom: 22 }}>
          <StatCard label="Пользователи" value={state.students.length + 2} note="преподаватели и студенты" icon={<Users size={18} />} />
          <StatCard label="Активные комнаты" value={active.length} note="идут прямо сейчас" icon={<DoorOpen size={18} />} tone="green" />
          <StatCard label="Завершённые" value={finished.length} note="архив экзаменов" icon={<ShieldCheck size={18} />} />
          <StatCard label="Хранилище" value="1,2 ГБ" note="демо-значение" icon={<HardDrive size={18} />} tone="amber" />
        </div>

        <div className="admin-grid">
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div className="card-head">
              <div>
                <div className="card-title">Пользователи</div>
                <div className="card-sub">Роли и доступ к системе</div>
              </div>
              <Badge tone="gray" plain>
                {users.length} записей
              </Badge>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Пользователь</th>
                    <th>E-mail</th>
                    <th>Роль</th>
                    <th>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.email}>
                      <td>
                        <div className="row">
                          <Avatar name={user.name} />
                          <span className="semibold">{user.name}</span>
                        </div>
                      </td>
                      <td className="small muted">{user.email}</td>
                      <td>
                        <Badge tone={user.tone}>{user.role}</Badge>
                      </td>
                      <td>
                        <Badge tone="green" plain>
                          Активен
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Сервисы</div>
                <div className="card-sub">Состояние контуров</div>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 8, paddingBottom: 8 }}>
              <div className="list">
                {services.map((service) => (
                  <div className="list-item" key={service.title}>
                    <span className="stat-icon" style={{ width: 34, height: 34, borderRadius: 9 }}>
                      <service.icon size={16} />
                    </span>
                    <div className="grow">
                      <div className="semibold small">{service.title}</div>
                      <div className="tiny muted">{service.note}</div>
                    </div>
                    <Badge tone={service.tone}>{service.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-head">
            <div>
              <div className="card-title">Комнаты</div>
              <div className="card-sub">Все сессии экзаменов</div>
            </div>
            <Link to="/teacher/rooms" className="btn btn-ghost btn-sm">
              Управлять
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Комната</th>
                  <th>Группа</th>
                  <th>PIN</th>
                  <th>Дата</th>
                  <th>Участники</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {state.rooms.map((room) => (
                  <tr key={room.id}>
                    <td className="semibold">{room.title}</td>
                    <td>{state.groups.find((group) => group.id === room.groupId)?.name ?? '—'}</td>
                    <td className="mono">{room.code}</td>
                    <td className="small muted">{formatDate(room.createdAt)}</td>
                    <td className="num">{room.participants.length}</td>
                    <td>
                      <Badge tone={room.status === 'active' ? 'green' : 'gray'}>
                        {room.status === 'active' ? 'Активна' : 'Завершена'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="row" style={{ marginTop: 22, gap: 8 }}>
          <span className="tiny muted">Прототип интерфейса ·</span>
          <Link to="/teacher" className="small semibold">
            <UserRound size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            войти как преподаватель
          </Link>
        </div>
      </main>
    </div>
  );
}
