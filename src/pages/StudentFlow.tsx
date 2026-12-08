import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CircleCheckBig,
  Clock,
  Delete,
  FileText,
  GraduationCap,
  KeyRound,
  Mic,
  Square,
  TriangleExclamationPoint,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import { Badge, Empty } from '../components/ui';
import { useApp } from '../store/AppStore';
import { DEMO_PIN, formatTime, plural, statusMeta, type PhotoItem } from '../data/mock';

type Step = 'pin' | 'identity' | 'waiting' | 'upload' | 'record' | 'review' | 'sent';

const stepOrder: Step[] = ['pin', 'identity', 'waiting', 'upload', 'record', 'review'];

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudentFlow() {
  const { state, joinRoom, approveEntry, submitMaterials } = useApp();
  const [step, setStep] = useState<Step>('pin');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [roomId, setRoomId] = useState('');
  const [entryId, setEntryId] = useState('');
  const [name, setName] = useState('');
  const [ticket, setTicket] = useState('');
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hasAudio, setHasAudio] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const room = state.rooms.find((item) => item.id === roomId);
  const entry = room?.participants.find((item) => item.id === entryId);
  const activeRooms = state.rooms.filter((item) => item.status === 'active');

  useEffect(() => {
    if (step !== 'waiting' || !entry) return;
    if (entry.status === 'approved') {
      setStep('upload');
    }
  }, [step, entry]);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    if (step !== 'pin') return;
    const onKey = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) {
        setCode((value) => (value + event.key).slice(0, 6));
        setError('');
      } else if (event.key === 'Backspace') {
        setCode((value) => value.slice(0, -1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  function press(digit: string) {
    setCode((value) => (value + digit).slice(0, 6));
    setError('');
  }

  function enterRoom() {
    const found = state.rooms.find((item) => item.code === code && item.status === 'active');
    if (!found) {
      setError('Комната с таким кодом не найдена или уже завершена');
      return;
    }
    setRoomId(found.id);
    setError('');
    setStep('identity');
  }

  function submitIdentity() {
    if (!name.trim()) {
      setError('Укажите ФИО');
      return;
    }
    const number = Number(ticket);
    if (!number || number < 1 || number > state.tickets.length) {
      setError(`Укажите номер билета от 1 до ${state.tickets.length}`);
      return;
    }
    const joined = joinRoom(code, name.trim(), number);
    if (!joined) {
      setError('Не удалось войти в комнату');
      return;
    }
    setRoomId(joined.roomId);
    setEntryId(joined.entryId);
    setError('');
    setStep('waiting');
  }

  function addDemoPhoto() {
    setPhotos((value) =>
      value.length >= 10
        ? value
        : [...value, { id: uid('p'), name: `Лист ${value.length + 1}.jpg` }],
    );
  }

  function onFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setPhotos((value) => [
      ...value,
      ...files.slice(0, 10 - value.length).map((file) => ({ id: uid('p'), name: file.name })),
    ]);
    event.target.value = '';
  }

  function startRecording() {
    setSeconds(0);
    setHasAudio(false);
    setRecording(true);
  }

  function stopRecording() {
    setRecording(false);
    if (seconds > 0) setHasAudio(true);
  }

  function submit() {
    if (!room || !entry) return;
    submitMaterials(room.id, entry.id, photos, hasAudio);
    setStep('sent');
  }

  const group = room ? state.groups.find((item) => item.id === room.groupId) : undefined;
  const stepIndex = stepOrder.indexOf(step);
  const waitingPosition = room
    ? room.participants.filter((item) => item.status === 'waiting').findIndex((item) => item.id === entryId) + 1
    : 0;
  const codeValid = code.length === 6;

  function renderPin() {
    return (
      <div className="stack">
        <div>
          <span className="eyebrow" style={{ background: 'var(--blue-soft)', color: 'var(--blue-dark)', border: 0 }}>
            <KeyRound size={13} /> Вход по коду
          </span>
          <h1 style={{ margin: '18px 0 8px', fontSize: 26 }}>Вход в комнату</h1>
          <p className="muted small">
            Введите 6-значный код, который преподаватель показал на экране или в QR-коде.
          </p>
        </div>

        <div className="pin-row" aria-label="Код комнаты">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className={`pin-cell${code[index] ? ' filled' : ''}${index === code.length ? ' active' : ''}`}
            >
              {code[index] ?? ''}
            </div>
          ))}
        </div>

        {error && (
          <div className="note warn">
            <TriangleExclamationPoint size={17} style={{ flex: 'none', marginTop: 1 }} />
            {error}
          </div>
        )}

        <div className="keypad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
            <button key={digit} type="button" onClick={() => press(String(digit))}>
              {digit}
            </button>
          ))}
          <button type="button" className="ghost" onClick={() => setCode('')}>
            Сброс
          </button>
          <button type="button" onClick={() => press('0')}>
            0
          </button>
          <button type="button" className="ghost" onClick={() => setCode((value) => value.slice(0, -1))} aria-label="Удалить цифру">
            <Delete size={20} />
          </button>
        </div>

        <button type="button" className="btn btn-primary btn-lg btn-block" disabled={!codeValid} onClick={enterRoom}>
          Продолжить
          <ArrowRight size={17} />
        </button>

        <div className="note">
          <GraduationCap size={17} style={{ flex: 'none', marginTop: 1 }} />
          <div>
            Демо-код: <b>{DEMO_PIN}</b>. Нажмите цифры на клавиатуре или экране.
          </div>
        </div>

        {activeRooms.length > 0 && (
          <div className="tiny muted" style={{ textAlign: 'center' }}>
            Сейчас открыта комната «{activeRooms[0].title}» · {activeRooms[0].code}
          </div>
        )}
      </div>
    );
  }

  function renderIdentity() {
    return (
      <div className="stack">
        <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setStep('pin')}>
          <ArrowLeft size={15} />
          Изменить код
        </button>
        <div>
          <span className="eyebrow" style={{ background: 'var(--green-soft)', color: 'var(--green)', border: 0 }}>
            <CircleCheckBig size={13} /> Комната найдена
          </span>
          <h1 style={{ margin: '18px 0 6px', fontSize: 26 }}>Представьтесь</h1>
          <p className="muted small">
            {room?.title} · {room?.discipline}
            {group ? ` · ${group.name}` : ''}
          </p>
        </div>

        <label className="field">
          <span className="label">ФИО</span>
          <div style={{ position: 'relative' }}>
            <UserRound size={17} style={{ position: 'absolute', left: 13, top: 15, color: 'var(--muted-2)' }} />
            <input
              className="input input-lg"
              style={{ paddingLeft: 40 }}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Смирнова Анна"
              autoComplete="name"
            />
          </div>
        </label>

        <label className="field">
          <span className="label">Номер билета</span>
          <input
            className="input input-lg"
            type="number"
            min={1}
            max={state.tickets.length}
            value={ticket}
            onChange={(event) => setTicket(event.target.value)}
            placeholder={`от 1 до ${state.tickets.length}`}
          />
          <span className="hint">Номер указан на вашем экзаменационном билете.</span>
        </label>

        {error && (
          <div className="note warn">
            <TriangleExclamationPoint size={17} style={{ flex: 'none', marginTop: 1 }} />
            {error}
          </div>
        )}

        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={submitIdentity}>
          Войти в комнату
          <ArrowRight size={17} />
        </button>

        <div className="note">
          <Camera size={17} style={{ flex: 'none', marginTop: 1 }} />
          Далее вы загрузите фотографии конспекта и запишете устный ответ.
        </div>
      </div>
    );
  }

  function renderWaiting() {
    if (!entry) {
      return (
        <Empty
          title="Сессия не найдена"
          note="Демо-данные могли быть сброшены. Начните заново."
          icon={<KeyRound size={22} />}
        />
      );
    }
    if (entry.status === 'rejected') {
      return (
        <div className="stack">
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="check-dot bad" style={{ width: 68, height: 68, margin: '0 auto 16px' }}>
              <X size={30} />
            </div>
            <h1 style={{ fontSize: 24 }}>Запрос отклонён</h1>
            <p className="muted small" style={{ marginTop: 8 }}>
              Преподаватель отклонил вход. Подойдите к преподавателю, чтобы уточнить причину.
            </p>
          </div>
          <Link to="/student" className="btn btn-ghost btn-lg btn-block" onClick={() => window.location.reload()}>
            Попробовать снова
          </Link>
        </div>
      );
    }
    if (entry.status === 'approved') {
      return (
        <div className="stack">
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="check-dot ok" style={{ width: 68, height: 68, margin: '0 auto 16px' }}>
              <Check size={30} />
            </div>
            <h1 style={{ fontSize: 24 }}>Вход подтверждён</h1>
            <p className="muted small" style={{ marginTop: 8 }}>
              Можно переходить к загрузке материалов.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => setStep('upload')}>
            Перейти к материалам
            <ArrowRight size={17} />
          </button>
        </div>
      );
    }

    return (
      <div className="stack">
        <div style={{ textAlign: 'center', padding: '10px 0 0' }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: 'var(--amber-soft)',
              color: 'var(--amber)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Clock size={30} />
          </div>
          <h1 style={{ fontSize: 24 }}>Ожидание подтверждения</h1>
          <p className="muted small" style={{ marginTop: 8 }}>
            Преподаватель проверяет запрос. Оставайтесь на странице.
          </p>
        </div>

        <div className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="between">
            <span className="muted small">Ваше место в очереди</span>
            <span className="semibold" style={{ fontSize: 20 }}>
              {waitingPosition > 0 ? waitingPosition : '—'}
            </span>
          </div>
          <hr className="divider" style={{ margin: '12px 0' }} />
          <div className="between">
            <span className="muted small">Билет</span>
            <span className="semibold">№{entry.ticketNumber}</span>
          </div>
          <div className="between" style={{ marginTop: 8 }}>
            <span className="muted small">Время запроса</span>
            <span className="semibold">{formatTime(entry.joinedAt)}</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-soft btn-block"
          onClick={() => {
            if (room) approveEntry(room.id, entry.id);
          }}
        >
          Демо: преподаватель подтвердил вход
        </button>

        <div className="note">
          <TriangleExclamationPoint size={17} style={{ flex: 'none', marginTop: 1 }} />
          В прототипе подтверждение не приходит с сервера — нажмите демо-кнопку, чтобы продолжить.
        </div>
      </div>
    );
  }

  function renderUpload() {
    return (
      <div className="stack">
        <div>
          <span className="eyebrow" style={{ background: 'var(--blue-soft)', color: 'var(--blue-dark)', border: 0 }}>
            <Camera size={13} /> Шаг 1 из 2
          </span>
          <h1 style={{ margin: '18px 0 8px', fontSize: 26 }}>Фотографии конспекта</h1>
          <p className="muted small">
            Сфотографируйте листы с письменным ответом. До {10} фотографий, форматы jpg и png.
          </p>
        </div>

        <div className="upload-grid">
          {photos.map((photo, index) => (
            <div className="upload-tile" key={photo.id}>
              <div className="mini-page" aria-hidden="true">
                {Array.from({ length: 9 }).map((_, line) => (
                  <i key={line} style={{ width: `${70 + ((line * 13 + index * 9) % 30)}%` }} />
                ))}
              </div>
              <div className="tile-name">{photo.name}</div>
              <button
                type="button"
                className="tile-remove"
                aria-label={`Удалить ${photo.name}`}
                onClick={() => setPhotos((value) => value.filter((item) => item.id !== photo.id))}
              >
                <X size={13} />
              </button>
            </div>
          ))}
          {photos.length < 10 && (
            <button type="button" className="upload-add" onClick={() => fileRef.current?.click()}>
              <Upload size={20} />
              <span>Добавить</span>
            </button>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          hidden
          onChange={onFiles}
        />

        <div className="between small muted">
          <span>
            {photos.length} из 10 ·{' '}
            {plural(photos.length, 'фотография', 'фотографии', 'фотографий')}
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={addDemoPhoto}>
            + Демо-фото
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          disabled={!photos.length}
          onClick={() => setStep('record')}
        >
          Продолжить
          <ArrowRight size={17} />
        </button>

        {!photos.length && (
          <div className="note">
            <FileText size={17} style={{ flex: 'none', marginTop: 1 }} />
            Добавьте хотя бы одну фотографию. В демо можно нажать «+ Демо-фото».
          </div>
        )}
      </div>
    );
  }

  function renderRecord() {
    return (
      <div className="stack">
        <div>
          <span className="eyebrow" style={{ background: 'var(--green-soft)', color: 'var(--green)', border: 0 }}>
            <Mic size={13} /> Шаг 2 из 2
          </span>
          <h1 style={{ margin: '18px 0 8px', fontSize: 26 }}>Устный ответ</h1>
          <p className="muted small">
            Запишите ответ на вопросы билета. Говорите чётко — запись уйдёт преподавателю вместе с
            фотографиями.
          </p>
        </div>

        <div className="recorder">
          <button
            type="button"
            className={`mic${recording ? ' rec' : ''}`}
            onClick={recording ? stopRecording : startRecording}
            aria-label={recording ? 'Остановить запись' : 'Начать запись'}
          >
            {recording ? <Square size={24} /> : <Mic size={30} />}
          </button>
          <div className="wave rec" aria-hidden="true" style={{ visibility: recording ? 'visible' : 'hidden' }}>
            {Array.from({ length: 24 }).map((_, index) => (
              <i key={index} style={{ height: `${10 + ((index * 5) % 22)}px`, animationDelay: `${index * 0.05}s` }} />
            ))}
          </div>
          <div className="timer">
            {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
          </div>
          <div className="small muted" style={{ marginTop: 6 }}>
            {recording ? 'Идёт запись · нажмите, чтобы остановить' : hasAudio ? 'Запись готова' : 'Нажмите микрофон, чтобы начать'}
          </div>
          {hasAudio && !recording && (
            <Badge tone="green" plain>
              <Check size={13} /> записано {seconds} с
            </Badge>
          )}
        </div>

        <div className="row">
          <button
            type="button"
            className="btn btn-ghost grow"
            onClick={startRecording}
            disabled={recording}
          >
            <Mic size={16} />
            {hasAudio ? 'Перезаписать' : 'Начать заново'}
          </button>
          <button
            type="button"
            className="btn btn-primary grow"
            disabled={!hasAudio || recording}
            onClick={() => setStep('review')}
          >
            Продолжить
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="note warn">
          <TriangleExclamationPoint size={17} style={{ flex: 'none', marginTop: 1 }} />
          В демо микрофон не записывается: таймер и волна имитируются. По ТЗ запись можно
          останавливать и отправлять частями.
        </div>

        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('upload')}>
          <ArrowLeft size={15} />
          Назад к фотографиям
        </button>
      </div>
    );
  }

  function renderReview() {
    return (
      <div className="stack">
        <div>
          <span className="eyebrow" style={{ background: 'var(--blue-soft)', color: 'var(--blue-dark)', border: 0 }}>
            <ClipboardIcon /> Проверка
          </span>
          <h1 style={{ margin: '18px 0 8px', fontSize: 26 }}>Проверьте материалы</h1>
          <p className="muted small">
            После отправки изменить фотографии и запись будет нельзя.
          </p>
        </div>

        <div className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="between">
            <span className="muted small">Студент</span>
            <span className="semibold">{entry?.name}</span>
          </div>
          <hr className="divider" style={{ margin: '12px 0' }} />
          <div className="between">
            <span className="muted small">Билет</span>
            <span className="semibold">№{entry?.ticketNumber}</span>
          </div>
          <div className="between" style={{ marginTop: 8 }}>
            <span className="muted small">Фотографии</span>
            <span className="semibold">{photos.length}</span>
          </div>
          <div className="between" style={{ marginTop: 8 }}>
            <span className="muted small">Аудио</span>
            <span className="semibold">{hasAudio ? `${seconds} с` : 'нет'}</span>
          </div>
        </div>

        <div className="upload-grid">
          {photos.slice(0, 6).map((photo, index) => (
            <div className="upload-tile" key={photo.id}>
              <div className="mini-page" aria-hidden="true">
                {Array.from({ length: 7 }).map((_, line) => (
                  <i key={line} style={{ width: `${65 + ((line * 11 + index * 7) % 30)}%` }} />
                ))}
              </div>
              <div className="tile-name">{photo.name}</div>
            </div>
          ))}
        </div>

        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={submit}>
          <Check size={17} />
          Отправить преподавателю
        </button>

        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('upload')}>
          <ArrowLeft size={15} />
          Изменить фотографии
        </button>
      </div>
    );
  }

  function renderSent() {
    const graded = entry?.status === 'graded';
    return (
      <div className="stack">
        <div style={{ textAlign: 'center', padding: '14px 0 0' }}>
          <div className="check-dot ok" style={{ width: 76, height: 76, margin: '0 auto 18px' }}>
            <CircleCheckBig size={36} />
          </div>
          <h1 style={{ fontSize: 25 }}>Материалы отправлены</h1>
          <p className="muted small" style={{ marginTop: 8 }}>
            {graded
              ? 'Преподаватель уже выставил оценку.'
              : 'Работа ушла на распознавание и проверку. Дождитесь решения преподавателя.'}
          </p>
        </div>

        {graded && entry?.grade && (
          <div className="card card-pad" style={{ textAlign: 'center', boxShadow: 'none' }}>
            <div className="tiny muted">Финальная оценка</div>
            <div className="score-big" style={{ justifyContent: 'center', marginTop: 4 }}>
              <strong>{entry.grade}</strong>
              <span>/ 5</span>
            </div>
            {entry.comment && <div className="small muted" style={{ marginTop: 8 }}>{entry.comment}</div>}
          </div>
        )}

        <div className="card card-pad" style={{ boxShadow: 'none' }}>
          <div className="timeline">
            {[
              ['Вход подтверждён', 'Преподаватель допустил вас в комнату'],
              ['Фотографии загружены', `${photos.length} ${plural(photos.length, 'лист', 'листа', 'листов')}`],
              ['Аудио записано', hasAudio ? `${seconds} ${plural(seconds, 'секунда', 'секунды', 'секунд')}` : 'без аудио'],
              ['Работа на проверке', graded ? 'Проверка завершена' : 'Распознавание и сверка с билетом'],
              ['Оценка', graded && entry?.grade ? `Выставлена: ${entry.grade}` : 'Ожидает преподавателя'],
            ].map(([title, note], index) => {
              const done = index < 4 || graded;
              const current = index === 4 && !graded;
              return (
                <div className="timeline-item" key={title}>
                  <div className="timeline-rail">
                    <div className={`timeline-dot ${done ? 'done' : current ? 'current' : ''}`}>
                      {done ? <Check size={13} /> : current ? <Clock size={13} /> : index + 1}
                    </div>
                    {index < 4 && <div className="timeline-line" />}
                  </div>
                  <div className="timeline-body">
                    <b>{title}</b>
                    <p>{note}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="note">
          <Clock size={17} style={{ flex: 'none', marginTop: 1 }} />
          Можно закрыть страницу. Статус работы виден преподавателю в комнате экзамена.
        </div>

        <div className="row">
          <Link to="/login" className="btn btn-ghost btn-block">
            На страницу входа
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              setStep('pin');
              setCode('');
              setPhotos([]);
              setHasAudio(false);
              setSeconds(0);
              setName('');
              setTicket('');
              setEntryId('');
              setRoomId('');
            }}
          >
            Новая попытка
          </button>
        </div>

        <div className="tiny muted" style={{ textAlign: 'center' }}>
          {entry ? `Статус: ${statusMeta[entry.status].label}` : 'Демо завершено'}
        </div>
      </div>
    );
  }

  function ClipboardIcon() {
    return <FileText size={13} />;
  }

  function content() {
    switch (step) {
      case 'pin':
        return renderPin();
      case 'identity':
        return renderIdentity();
      case 'waiting':
        return renderWaiting();
      case 'upload':
        return renderUpload();
      case 'record':
        return renderRecord();
      case 'review':
        return renderReview();
      case 'sent':
        return renderSent();
      default:
        return null;
    }
  }

  return (
    <div className="student-page">
      <div className="student-shell">
        <div className="student-top">
          <Link to="/login" className="row" style={{ textDecoration: 'none', color: 'var(--text)' }}>
            <span className="brand-mark" style={{ width: 34, height: 34, fontSize: 16 }}>
              А
            </span>
            <span>
              <span className="semibold" style={{ display: 'block', fontSize: 15 }}>
                Атестатус
              </span>
              <span className="tiny muted">экзамен студента</span>
            </span>
          </Link>
          {room ? (
            <Badge tone="blue" plain>
              <KeyRound size={12} /> {room.code}
            </Badge>
          ) : (
            <Link to="/login" className="small muted">
              Выйти
            </Link>
          )}
        </div>

        <div className="student-body">
          {step !== 'sent' && (
            <div className="steps" aria-hidden="true">
              {stepOrder.map((item, index) => (
                <i key={item} className={index < stepIndex ? 'done' : index === stepIndex ? 'on' : ''} />
              ))}
            </div>
          )}
          {content()}
        </div>

        <div className="student-foot">
          <div className="row" style={{ justifyContent: 'center' }}>
            <span className="tiny muted">
              Демо-прототип · персональные данные не отправляются
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
