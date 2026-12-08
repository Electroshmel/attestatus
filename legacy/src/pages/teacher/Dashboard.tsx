import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChartColumn,
  CircleCheckBig,
  ClipboardCheck,
  Clock,
  DoorOpen,
  GraduationCap,
  Plus,
  ScanText,
  Users,
} from 'lucide-react';
import { Avatar, Badge, Empty, ProgressBar, StatCard } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { formatDate, formatTime, plural, statusMeta } from '../../data/mock';

export function Dashboard() {
  const { state, activeRoom } = useApp();

  const waiting = activeRoom?.participants.filter((entry) => entry.status === 'waiting') ?? [];
  const submittedAll = state.rooms.flatMap((room) =>
    room.participants
      .filter((entry) => entry.status === 'submitted')
      .map((entry) => ({ room, entry })),
  );
  const gradedEntries = state.rooms.flatMap((room) =>
    room.participants.filter((entry) => entry.status === 'graded' && entry.grade),
  );
  const grades = [
    ...state.history.map((item) => item.grade),
    ...gradedEntries.map((entry) => entry.grade ?? 0),
  ].filter(Boolean);
  const average = grades.length ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length : 0;
  const finishedRooms = state.rooms.filter((room) => room.status === 'finished');
  const group = state.groups.find((item) => item.id === activeRoom?.groupId);

  const rawToday = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  const today = rawToday.charAt(0).toUpperCase() + rawToday.slice(1);

  const attention = [
    ...waiting.map((entry) => ({
      id: entry.id,
      name: entry.name,
      note: `Просит вход · билет №${entry.ticketNumber}`,
      room: activeRoom,
      tone: 'amber' as const,
      label: 'В очереди',
    })),
    ...submittedAll.map(({ room, entry }) => ({
      id: entry.id,
      name: entry.name,
      note: `Работа на проверке · билет №${entry.ticketNumber}`,
      room,
      tone: 'blue' as const,
      label: 'Проверить',
    })),
  ].slice(0, 5);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Добрый день, {state.teacher.name.split(' ')[0]}</h1>
          <p className="page-sub">
            {today}
          </p>
        </div>
        <div className="row">
          <Link to="/teacher/rooms" className="btn btn-ghost">
            <DoorOpen size={17} />
            Все комнаты
          </Link>
          <Link to="/teacher/rooms?new=1" className="btn btn-primary">
            <Plus size={17} />
            Создать комнату
          </Link>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 22 }}>
        <StatCard
          label="В очереди"
          value={waiting.length}
          note={`${plural(waiting.length, 'студент ждёт', 'студента ждут', 'студентов ждут')} подтверждения`}
          icon={<Users size={19} />}
          tone="amber"
        />
        <StatCard
          label="На проверке"
          value={submittedAll.length}
          note="работы с распознанным текстом"
          icon={<ClipboardCheck size={19} />}
        />
        <StatCard
          label="Средний балл"
          value={average ? average.toFixed(1) : '—'}
          note={`по ${grades.length} оценённым работам`}
          icon={<GraduationCap size={19} />}
          tone="green"
        />
        <StatCard
          label="Проведено экзаменов"
          value={finishedRooms.length}
          note="комнаты завершены"
          icon={<CircleCheckBig size={19} />}
          tone="green"
        />
      </div>

      <div className="dash-grid">
        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Активная комната</div>
                <div className="card-sub">
                  {activeRoom ? `${activeRoom.discipline} · ${group?.name ?? 'группа'}` : 'Сейчас нет открытых комнат'}
                </div>
              </div>
              {activeRoom ? (
                <Badge tone="green">Идёт экзамен</Badge>
              ) : (
                <Badge tone="gray">Нет комнаты</Badge>
              )}
            </div>
            {activeRoom ? (
              <div className="card-body stack">
                <div className="between" style={{ flexWrap: 'wrap' }}>
                  <div className="code-box" style={{ flex: '1 1 260px' }}>
                    <div>
                      <div className="tiny muted">Код для студентов</div>
                      <div className="code-value">{activeRoom.code}</div>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                      <Badge tone="blue" plain>
                        <Clock size={13} /> открыта в {formatTime(activeRoom.createdAt)}
                      </Badge>
                    </div>
                  </div>
                  <Link to={`/teacher/rooms/${activeRoom.id}`} className="btn btn-primary">
                    Открыть комнату
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  <div className="soft-panel">
                    <div className="tiny muted">Очередь</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {waiting.length}
                    </div>
                  </div>
                  <div className="soft-panel">
                    <div className="tiny muted">В комнате</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {activeRoom.participants.filter((entry) => entry.status === 'approved').length}
                    </div>
                  </div>
                  <div className="soft-panel">
                    <div className="tiny muted">На проверке</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {activeRoom.participants.filter((entry) => entry.status === 'submitted').length}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="between" style={{ marginBottom: 8 }}>
                    <span className="semibold small">Очередь на вход</span>
                    <span className="tiny muted">
                      {waiting.length ? `${waiting.length} ${plural(waiting.length, 'запрос', 'запроса', 'запросов')}` : 'пусто'}
                    </span>
                  </div>
                  <div className="list">
                    {waiting.slice(0, 3).map((entry) => (
                      <div className="list-item" key={entry.id}>
                        <Avatar name={entry.name} />
                        <div className="grow">
                          <div className="semibold small">{entry.name}</div>
                          <div className="tiny muted">
                            Билет №{entry.ticketNumber} · подошёл в {formatTime(entry.joinedAt)}
                          </div>
                        </div>
                        <Badge tone="amber">Ждёт</Badge>
                      </div>
                    ))}
                    {!waiting.length && (
                      <div className="small muted" style={{ padding: '10px 0' }}>
                        Новые запросы появятся здесь, когда студенты введут код комнаты.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <Empty
                title="Комната ещё не создана"
                note="Создайте комнату, чтобы получить PIN и QR для студентов."
                icon={<DoorOpen size={22} />}
              />
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Последние комнаты</div>
                <div className="card-sub">История экзаменов и текущие сессии</div>
              </div>
              <Link to="/teacher/rooms" className="small semibold">
                Все комнаты
              </Link>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Комната</th>
                    <th>Группа</th>
                    <th>Код</th>
                    <th>Дата</th>
                    <th>Оценено</th>
                    <th>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {state.rooms.slice(0, 4).map((room) => {
                    const roomGroup = state.groups.find((item) => item.id === room.groupId);
                    const graded = room.participants.filter((entry) => entry.status === 'graded').length;
                    return (
                      <tr key={room.id}>
                        <td>
                          <Link to={`/teacher/rooms/${room.id}`} className="semibold">
                            {room.title}
                          </Link>
                          <div className="tiny muted">{room.discipline}</div>
                        </td>
                        <td>{roomGroup?.name ?? '—'}</td>
                        <td className="mono">{room.code}</td>
                        <td>{formatDate(room.createdAt)}</td>
                        <td>{graded}</td>
                        <td>
                          <Badge tone={room.status === 'active' ? 'green' : 'gray'}>
                            {room.status === 'active' ? 'Активна' : 'Завершена'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div className="card-title">Требуют внимания</div>
              <Badge tone={attention.length ? 'amber' : 'green'} plain>
                {attention.length}
              </Badge>
            </div>
            <div className="card-body" style={{ paddingTop: 8, paddingBottom: 8 }}>
              <div className="list">
                {attention.map((item) => (
                  <div className="list-item" key={item.id}>
                    <Avatar name={item.name} tone={item.tone === 'blue' ? 'green' : undefined} />
                    <div className="grow">
                      <div className="semibold small">{item.name}</div>
                      <div className="tiny muted">{item.note}</div>
                    </div>
                    {item.room && (
                      <Link
                        to={
                          item.tone === 'blue'
                            ? `/teacher/rooms/${item.room.id}/review/${item.id}`
                            : `/teacher/rooms/${item.room.id}`
                        }
                        className="btn btn-soft btn-sm"
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
                {!attention.length && (
                  <div className="small muted" style={{ padding: '14px 0' }}>
                    Всё обработано. Новые работы появятся здесь автоматически.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">Быстрые действия</div>
            </div>
            <div className="card-body stack-sm">
              <Link to="/teacher/rooms?new=1" className="btn btn-primary btn-block">
                <Plus size={16} />
                Создать комнату
              </Link>
              <Link to="/teacher/tickets" className="btn btn-ghost btn-block">
                <BookOpen size={16} />
                Банк билетов
              </Link>
              <Link to="/teacher/analytics" className="btn btn-ghost btn-block">
                <ChartColumn size={16} />
                Открыть аналитику
              </Link>
            </div>
          </div>

          <div className="card card-pad">
            <div className="row" style={{ marginBottom: 10 }}>
              <span className="stat-icon">
                <ScanText size={18} />
              </span>
              <div>
                <div className="semibold small">Проверка с ИИ</div>
                <div className="tiny muted">предварительная оценка</div>
              </div>
            </div>
            <div className="tiny muted" style={{ marginBottom: 6 }}>
              Средняя точность распознавания в демо
            </div>
            <ProgressBar value={94} tone="green" />
            <div className="tiny muted" style={{ marginTop: 8 }}>
              94% · мок-значение, модель не подключена
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 22 }}>
        <div className="card-head">
          <div>
            <div className="card-title">Статусы работ в активной комнате</div>
            <div className="card-sub">Кто уже в комнате и чьи материалы ждут проверки</div>
          </div>
          {activeRoom && (
            <Link to={`/teacher/rooms/${activeRoom.id}`} className="btn btn-ghost btn-sm">
              Управлять
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Студент</th>
                <th>Билет</th>
                <th>Материалы</th>
                <th>Статус</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {(activeRoom?.participants ?? []).map((entry) => (
                <tr key={entry.id}>
                  <td>
                    <div className="row">
                      <Avatar name={entry.name} />
                      <span className="semibold">{entry.name}</span>
                    </div>
                  </td>
                  <td>№{entry.ticketNumber}</td>
                  <td>
                    <span className="small muted">
                      {entry.photos.length} фото · {entry.hasAudio ? 'аудио' : 'без аудио'}
                    </span>
                  </td>
                  <td>
                    <Badge tone={entry.status === 'graded' ? 'green' : entry.status === 'waiting' ? 'amber' : 'blue'}>
                      {statusMeta[entry.status].label}
                    </Badge>
                  </td>
                  <td>
                    {entry.status === 'submitted' ? (
                      <Link
                        to={`/teacher/rooms/${activeRoom?.id}/review/${entry.id}`}
                        className="btn btn-soft btn-sm"
                      >
                        Проверить
                      </Link>
                    ) : (
                      <span className="tiny muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {!activeRoom?.participants.length && (
                <tr>
                  <td colSpan={5}>
                    <Empty title="В комнате пока никого" note="Студенты появятся после входа по PIN." />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

