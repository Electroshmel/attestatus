import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowRight, Clock, Copy, DoorOpen, Plus, Users } from 'lucide-react';
import { Badge, Empty, Modal } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { formatDate } from '../../data/mock';

export function Rooms() {
  const { state, createRoom, notify } = useApp();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(params.get('new') === '1');
  const [title, setTitle] = useState('Экзамен по базам данных');
  const [discipline, setDiscipline] = useState('Базы данных');
  const [groupId, setGroupId] = useState(state.groups[0]?.id ?? '');

  function close() {
    setOpen(false);
    if (params.get('new')) {
      params.delete('new');
      setParams(params, { replace: true });
    }
  }

  function copy(code: string) {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    notify(`Код ${code} скопирован`);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const room = createRoom({ title, discipline, groupId });
    close();
    notify('Комната создана. PIN и QR готовы для студентов.');
    navigate(`/teacher/rooms/${room.id}`);
  }

  const active = state.rooms.filter((room) => room.status === 'active');
  const finished = state.rooms.filter((room) => room.status === 'finished');

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Комнаты экзамена</h1>
          <p className="page-sub">Создавайте сессии, раздавайте PIN и модерируйте очередь.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={17} />
          Создать комнату
        </button>
      </div>

      <h2 style={{ fontSize: 17, marginBottom: 12 }}>Активные</h2>
      {active.length ? (
        <div className="room-cards">
          {active.map((room) => {
            const group = state.groups.find((item) => item.id === room.groupId);
            const waiting = room.participants.filter((entry) => entry.status === 'waiting').length;
            const submitted = room.participants.filter((entry) => entry.status === 'submitted').length;
            return (
              <div className="card room-card" key={room.id}>
                <div className="between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <h3>{room.title}</h3>
                    <div className="tiny muted">
                      {room.discipline} · {group?.name ?? 'без группы'}
                    </div>
                  </div>
                  <Badge tone="green">Активна</Badge>
                </div>

                <div className="between">
                  <div>
                    <div className="tiny muted">PIN</div>
                    <div className="room-code">{room.code}</div>
                  </div>
                  <div className="qr-wrap">
                    <QRCodeSVG
                      value={`https://attestatus.demo/student?pin=${room.code}`}
                      size={64}
                      bgColor="#ffffff"
                      fgColor="#0b2559"
                    />
                  </div>
                </div>

                <div className="row-wrap small muted">
                  <span className="row" style={{ gap: 5 }}>
                    <Users size={14} /> {room.participants.length} участников
                  </span>
                  <span className="row" style={{ gap: 5 }}>
                    <Clock size={14} /> {waiting} в очереди
                  </span>
                  <span>{submitted} на проверке</span>
                </div>

                <div className="row">
                  <Link to={`/teacher/rooms/${room.id}`} className="btn btn-primary grow">
                    Открыть
                    <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => copy(room.code)}
                    aria-label="Скопировать PIN"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <Empty
            title="Нет активных комнат"
            note="Создайте комнату, чтобы студенты могли войти по PIN."
            icon={<DoorOpen size={22} />}
          />
        </div>
      )}

      <h2 style={{ fontSize: 17, margin: '30px 0 12px' }}>Завершённые</h2>
      {finished.length ? (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Комната</th>
                <th>Группа</th>
                <th>Дата</th>
                <th>PIN</th>
                <th>Оценено</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {finished.map((room) => {
                const group = state.groups.find((item) => item.id === room.groupId);
                const graded = room.participants.filter((entry) => entry.status === 'graded').length;
                return (
                  <tr key={room.id}>
                    <td>
                      <div className="semibold">{room.title}</div>
                      <div className="tiny muted">{room.discipline}</div>
                    </td>
                    <td>{group?.name ?? '—'}</td>
                    <td>{formatDate(room.createdAt)}</td>
                    <td className="mono">{room.code}</td>
                    <td>
                      {graded} из {room.participants.length}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/teacher/rooms/${room.id}`} className="btn btn-ghost btn-sm">
                        Открыть
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <Empty title="Завершённых комнат пока нет" icon={<DoorOpen size={22} />} />
        </div>
      )}

      <Modal
        open={open}
        onClose={close}
        title="Новая комната экзамена"
        subtitle="После создания система сгенерирует 6-значный PIN и QR-код."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={close}>
              Отмена
            </button>
            <button type="submit" form="create-room" className="btn btn-primary">
              Создать комнату
            </button>
          </>
        }
      >
        <form id="create-room" className="stack" onSubmit={submit}>
          <label className="field">
            <span className="label">Название</span>
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Например, Экзамен по базам данных"
              required
            />
          </label>
          <div className="form-grid">
            <label className="field">
              <span className="label">Дисциплина</span>
              <input
                className="input"
                value={discipline}
                onChange={(event) => setDiscipline(event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="label">Группа</span>
              <select
                className="select"
                value={groupId}
                onChange={(event) => setGroupId(event.target.value)}
              >
                {state.groups.map((group) => (
                  <option value={group.id} key={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="note">
            <DoorOpen size={17} style={{ flex: 'none', marginTop: 1 }} />
            Студенты входят по PIN, указывают ФИО и номер билета. Преподаватель подтверждает вход в
            очереди.
          </div>
        </form>
      </Modal>
    </>
  );
}

