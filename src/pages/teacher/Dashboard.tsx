import { Link } from 'react-router-dom';
import { ArrowRight, Clock, DoorOpen, Plus } from 'lucide-react';
import { Avatar, Badge, Empty } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { formatDate, formatTime } from '../../data/mock';

export function Dashboard() {
  const { state, activeRoom } = useApp();

  const waiting = activeRoom?.participants.filter((entry) => entry.status === 'waiting') ?? [];
  const submittedAll = state.rooms.flatMap((room) =>
    room.participants
      .filter((entry) => entry.status === 'submitted')
      .map((entry) => ({ room, entry })),
  );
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
      label: 'В очереди',
      tone: 'amber' as const,
    })),
    ...submittedAll.map(({ room, entry }) => ({
      id: entry.id,
      name: entry.name,
      note: `Работа на проверке · билет №${entry.ticketNumber}`,
      room,
      label: 'Проверить',
      tone: 'blue' as const,
    })),
  ].slice(0, 4);

  const approved = activeRoom?.participants.filter((entry) => entry.status === 'approved').length ?? 0;
  const submitted = activeRoom?.participants.filter((entry) => entry.status === 'submitted').length ?? 0;
  const graded = activeRoom?.participants.filter((entry) => entry.status === 'graded').length ?? 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Добрый день, {state.teacher.name.split(' ')[0]}</h1>
          <p className="page-sub">{today}</p>
        </div>
        <div className="row">
          <Link to="/teacher/rooms?new=1" className="btn btn-primary">
            <Plus size={17} />
            Создать комнату
          </Link>
        </div>
      </div>

      <div className="dash-grid">
        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">
                  {activeRoom ? 'Активная комната' : 'Экзаменационная комната'}
                </div>
                <div className="card-sub">
                  {activeRoom
                    ? `${activeRoom.title} · ${group?.name ?? 'группа'}`
                    : 'Сейчас нет открытых комнат'}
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

                <div className="dash-counters">
                  <div className="soft-panel">
                    <div className="tiny muted">Очередь</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {waiting.length}
                    </div>
                  </div>
                  <div className="soft-panel">
                    <div className="tiny muted">В комнате</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {approved}
                    </div>
                  </div>
                  <div className="soft-panel">
                    <div className="tiny muted">На проверке</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {submitted}
                    </div>
                  </div>
                  <div className="soft-panel">
                    <div className="tiny muted">Оценено</div>
                    <div className="semibold" style={{ fontSize: 22 }}>
                      {graded}
                    </div>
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
                <div className="card-sub">Текущие сессии и завершённые экзамены</div>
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
                    <th>Дата</th>
                    <th>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {state.rooms.slice(0, 4).map((room) => {
                    const roomGroup = state.groups.find((item) => item.id === room.groupId);
                    return (
                      <tr key={room.id}>
                        <td>
                          <Link to={`/teacher/rooms/${room.id}`} className="semibold">
                            {room.title}
                          </Link>
                          <div className="tiny muted">{room.discipline}</div>
                        </td>
                        <td>{roomGroup?.name ?? '—'}</td>
                        <td>{formatDate(room.createdAt)}</td>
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
              <div>
                <div className="card-title">Требуют внимания</div>
                <div className="card-sub">Очередь и работы на проверке</div>
              </div>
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
        </div>
      </div>
    </>
  );
}
