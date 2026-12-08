import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ClipboardCheck,
  Copy,
  DoorOpen,
  Eye,
  EyeOff,
  FileText,
  Mic,
  QrCode,
  SquareStop,
  Users,
} from 'lucide-react';
import { Avatar, Badge, Empty, Modal, StatCard } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { formatDate, formatTime, statusMeta } from '../../data/mock';

type SortKey = 'name' | 'ticket' | 'time' | 'materials' | 'status';

const STATUS_RANK: Record<string, number> = {
  waiting: 0,
  approved: 1,
  submitted: 2,
  graded: 3,
  rejected: 4,
};

export function RoomDetail() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { state, approveEntry, rejectEntry, finishRoom, notify } = useApp();
  const [finishOpen, setFinishOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('time');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [hideGraded, setHideGraded] = useState(false);
  const room = state.rooms.find((item) => item.id === roomId);

  if (!room) {
    return (
      <div className="card">
        <Empty
          title="Комната не найдена"
          note="Возможно, она была удалена или ссылка устарела."
          icon={<DoorOpen size={22} />}
        />
        <div style={{ textAlign: 'center', paddingBottom: 24 }}>
          <Link to="/teacher/rooms" className="btn btn-ghost">
            <ArrowLeft size={16} />
            К списку комнат
          </Link>
        </div>
      </div>
    );
  }

  const group = state.groups.find((item) => item.id === room.groupId);
  const waiting = room.participants.filter((entry) => entry.status === 'waiting');
  const approved = room.participants.filter((entry) => entry.status === 'approved');
  const submitted = room.participants.filter((entry) => entry.status === 'submitted');
  const graded = room.participants.filter((entry) => entry.status === 'graded');
  const activeRoomId = room.id;
  const activeRoomCode = room.code;

  const visibleParticipants = room.participants
    .filter((entry) => !hideGraded || entry.status !== 'graded')
    .slice()
    .sort((a, b) => {
      let diff = 0;
      switch (sortKey) {
        case 'name':
          diff = a.name.localeCompare(b.name, 'ru');
          break;
        case 'ticket':
          diff = a.ticketNumber - b.ticketNumber;
          break;
        case 'time':
          diff = a.joinedAt.localeCompare(b.joinedAt);
          break;
        case 'materials':
          diff = a.photos.length - b.photos.length || Number(a.hasAudio) - Number(b.hasAudio);
          break;
        case 'status':
          diff = (STATUS_RANK[a.status] ?? 0) - (STATUS_RANK[b.status] ?? 0);
          break;
      }
      return sortDir === 'asc' ? diff : -diff;
    });

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  function sortHeader(key: SortKey, label: string) {
    const isActive = sortKey === key;
    return (
      <th aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button
          type="button"
          className={`th-sort${isActive ? ' active' : ''}`}
          onClick={() => toggleSort(key)}
          title="Сортировать по столбцу"
        >
          {label}
          {isActive ? (
            sortDir === 'asc' ? (
              <ArrowUp size={13} />
            ) : (
              <ArrowDown size={13} />
            )
          ) : (
            <ArrowUpDown size={13} className="sort-idle" />
          )}
        </button>
      </th>
    );
  }

  function copyCode() {
    navigator.clipboard?.writeText(activeRoomCode).catch(() => undefined);
    notify(`Код ${activeRoomCode} скопирован`);
  }

  function finish() {
    finishRoom(activeRoomId);
    setFinishOpen(false);
    notify('Комната завершена. Студенты больше не смогут войти по PIN.', 'warn');
    navigate('/teacher/rooms');
  }

  return (
    <>
      <div className="row" style={{ marginBottom: 14 }}>
        <Link to="/teacher/rooms" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          Комнаты
        </Link>
        <span className="tiny muted">/ {room.title}</span>
      </div>

      <div className="page-head">
        <div>
          <div className="row" style={{ gap: 10 }}>
            <h1>{room.title}</h1>
            <Badge tone={room.status === 'active' ? 'green' : 'gray'}>
              {room.status === 'active' ? 'Идёт экзамен' : 'Завершена'}
            </Badge>
          </div>
          <p className="page-sub">
            {room.discipline} · {group?.name ?? 'без группы'} · создана {formatDate(room.createdAt)} в{' '}
            {formatTime(room.createdAt)}
          </p>
        </div>
        <div className="row">
          <a href="/student" target="_blank" rel="noreferrer" className="btn btn-ghost">
            <DoorOpen size={16} />
            Интерфейс студента
          </a>
          {room.status === 'active' && (
            <button type="button" className="btn btn-danger" onClick={() => setFinishOpen(true)}>
              <SquareStop size={16} />
              Завершить комнату
            </button>
          )}
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 22 }}>
        <StatCard label="В очереди" value={waiting.length} note="ждут подтверждения" icon={<Users size={18} />} tone="amber" />
        <StatCard label="В комнате" value={approved.length} note="допущены к ответу" icon={<DoorOpen size={18} />} />
        <StatCard label="На проверке" value={submitted.length} note="материалы загружены" icon={<ClipboardCheck size={18} />} />
        <StatCard label="Оценено" value={graded.length} note="финальные оценки" icon={<FileText size={18} />} tone="green" />
      </div>

      <div className="room-grid">
        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Очередь и участники</div>
                <div className="card-sub">Подтверждайте вход и открывайте работы на проверку</div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${hideGraded ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setHideGraded((value) => !value)}
                  aria-pressed={hideGraded}
                  disabled={!graded.length}
                  title={
                    graded.length
                      ? hideGraded
                        ? 'Показать оценённых участников'
                        : 'Скрыть всех оценённых участников'
                      : 'Оценённых участников пока нет'
                  }
                >
                  {hideGraded ? <EyeOff size={14} /> : <Eye size={14} />}
                  {hideGraded ? 'Показать оценённых' : 'Скрыть оценённых'}
                  {graded.length > 0 && ` (${graded.length})`}
                </button>
                <Badge tone="blue" plain>
                  {hideGraded
                    ? `показано ${visibleParticipants.length} из ${room.participants.length}`
                    : `всего ${room.participants.length}`}
                </Badge>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {sortHeader('name', 'Студент')}
                    {sortHeader('ticket', 'Билет')}
                    {sortHeader('time', 'Время')}
                    {sortHeader('materials', 'Материалы')}
                    {sortHeader('status', 'Статус')}
                    <th style={{ textAlign: 'right' }}>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleParticipants.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <div className="row">
                          <Avatar name={entry.name} />
                          <div>
                            <div className="semibold small">{entry.name}</div>
                            <div className="tiny muted">
                              {entry.studentId ? 'из списка группы' : 'вошёл по PIN'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="num">№{entry.ticketNumber}</td>
                      <td className="small muted">{formatTime(entry.joinedAt)}</td>
                      <td>
                        <div className="row small muted" style={{ gap: 10 }}>
                          <span className="row" style={{ gap: 4 }}>
                            <FileText size={13} /> {entry.photos.length}
                          </span>
                          <span className="row" style={{ gap: 4, opacity: entry.hasAudio ? 1 : 0.4 }}>
                            <Mic size={13} /> {entry.hasAudio ? 'да' : 'нет'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <Badge
                          tone={
                            entry.status === 'graded'
                              ? 'green'
                              : entry.status === 'rejected'
                                ? 'red'
                                : entry.status === 'waiting'
                                  ? 'amber'
                                  : 'blue'
                          }
                        >
                          {statusMeta[entry.status].label}
                        </Badge>
                        {entry.status === 'graded' && entry.grade && (
                          <span className="tiny muted" style={{ marginLeft: 6 }}>
                            {entry.grade}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="queue-row-actions">
                          {entry.status === 'waiting' && room.status === 'active' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => {
                                  approveEntry(room.id, entry.id);
                                  notify(`${entry.name} допущен(а) в комнату`);
                                }}
                              >
                                Принять
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  rejectEntry(room.id, entry.id);
                                  notify(`Запрос ${entry.name} отклонён`, 'warn');
                                }}
                              >
                                Отклонить
                              </button>
                            </>
                          )}
                          {entry.status === 'approved' && (
                            <span className="tiny muted">ожидает материалы</span>
                          )}
                          {entry.status === 'submitted' && (
                            <Link
                              to={`/teacher/rooms/${room.id}/review/${entry.id}`}
                              className="btn btn-soft btn-sm"
                            >
                              Проверить
                              <ArrowRight size={13} />
                            </Link>
                          )}
                          {entry.status === 'graded' && (
                            <Link
                              to={`/teacher/rooms/${room.id}/review/${entry.id}`}
                              className="btn btn-ghost btn-sm"
                            >
                              Открыть
                            </Link>
                          )}
                          {entry.status === 'rejected' && <span className="tiny muted">—</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!room.participants.length && (
                    <tr>
                      <td colSpan={6}>
                        <Empty
                          title="Пока никого"
                          note="Передайте студентам PIN или QR-код. Запросы на вход появятся здесь."
                          icon={<Users size={22} />}
                        />
                      </td>
                    </tr>
                  )}
                  {!visibleParticipants.length && room.participants.length > 0 && (
                    <tr>
                      <td colSpan={6}>
                        <Empty
                          title="Оценённые участники скрыты"
                          note="Нажмите «Показать оценённых», чтобы вернуть их в таблицу."
                          icon={<FileText size={22} />}
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card card-pad">
            <div className="between" style={{ marginBottom: 12 }}>
              <div>
                <div className="tiny muted">Код для входа</div>
                <div className="code-value">{room.code}</div>
              </div>
              <div className="qr-wrap">
                <QRCodeSVG
                  value={`https://attestatus.demo/student?pin=${room.code}`}
                  size={92}
                  bgColor="#ffffff"
                  fgColor="#0b2559"
                />
              </div>
            </div>
            <div className="row">
              <button type="button" className="btn btn-soft grow" onClick={copyCode}>
                <Copy size={15} />
                Скопировать PIN
              </button>
              <span className="btn btn-ghost btn-icon" aria-label="QR-код">
                <QrCode size={16} />
              </span>
            </div>
          </div>

          <div className="card card-pad">
            <div className="card-title" style={{ marginBottom: 10 }}>
              Сводка
            </div>
            <div className="side-stat">
              <span className="muted">Группа</span>
              <b>{group?.name ?? '—'}</b>
            </div>
            <div className="side-stat">
              <span className="muted">Дисциплина</span>
              <b>{room.discipline}</b>
            </div>
            <div className="side-stat">
              <span className="muted">Всего участников</span>
              <b>{room.participants.length}</b>
            </div>
            <div className="side-stat">
              <span className="muted">Оценено</span>
              <b>
                {graded.length} / {room.participants.length}
              </b>
            </div>
            <div className="side-stat">
              <span className="muted">Средний балл</span>
              <b>
                {graded.length
                  ? (
                      graded.reduce((sum, entry) => sum + (entry.grade ?? 0), 0) / graded.length
                    ).toFixed(1)
                  : '—'}
              </b>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        title="Завершить комнату?"
        subtitle="Студенты больше не смогут войти по PIN. Уже загруженные работы останутся доступны."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFinishOpen(false)}>
              Отмена
            </button>
            <button type="button" className="btn btn-danger" onClick={finish}>
              Завершить
            </button>
          </>
        }
      >
        <div className="note warn">
          <SquareStop size={17} style={{ flex: 'none', marginTop: 1 }} />
          Комната «{room.title}» будет переведена в статус «Завершена».
        </div>
      </Modal>
    </>
  );
}

