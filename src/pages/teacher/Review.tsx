import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleCheckBig,
  CircleExclamationPoint,
  FileText,
  Mic,
  Pause,
  Play,
  Sparkles,
  TriangleExclamationPoint,
} from 'lucide-react';
import { Avatar, Badge, Empty, ProgressBar } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { generatedAi, statusMeta } from '../../data/mock';

function highlight(line: string, errors: { phrase: string }[]): ReactNode {
  const found = errors.find((error) => line.includes(error.phrase));
  if (!found) return line;
  const index = line.indexOf(found.phrase);
  return (
    <>
      {line.slice(0, index)}
      <mark>{found.phrase}</mark>
      {line.slice(index + found.phrase.length)}
    </>
  );
}

function ScanSheet({ entryName, number, lines }: { entryName: string; number: number; lines: string[] }) {
  return (
    <div className="scan-page">
      <div className="scan-head">
        <span>Экзаменационный лист · {entryName}</span>
        <span>Лист {number}</span>
      </div>
      <div className="scan-hand">{lines[0] ?? `Билет №${number}`}</div>
      <div className="scan-formula">
        {number % 2 === 0 ? 'S = {x ∈ D | x ≥ 0}' : 'R(A, B) ⊂ D₁ × D₂'}
      </div>
      {lines.slice(1).map((line, index) => (
        <div className="scan-hand" key={`${number}-${index}`} style={{ fontSize: 12.5, marginBottom: 8 }}>
          {line}
        </div>
      ))}
      <div className="scan-line w-90" />
      <div className="scan-line w-75" />
      <div className="scan-line w-60" />
      <div className="scan-stamp">ПРОВЕРЕНО</div>
    </div>
  );
}

function AudioBar({ duration = 48 }: { duration?: number }) {
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value >= duration) {
          setPlaying(false);
          return duration;
        }
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, duration]);

  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return (
    <div className="audio-bar">
      <button
        type="button"
        className="audio-play"
        onClick={() => {
          if (seconds >= duration) setSeconds(0);
          setPlaying((value) => !value);
        }}
        aria-label={playing ? 'Пауза' : 'Слушать'}
      >
        {playing ? <Pause size={17} /> : <Play size={17} />}
      </button>
      <div className="grow">
        <div className="audio-track" aria-hidden="true">
          {Array.from({ length: 64 }).map((_, index) => (
            <i
              key={index}
              className={index / 64 <= seconds / duration ? 'on' : ''}
              style={{ height: `${8 + ((index * 7) % 18)}px` }}
            />
          ))}
        </div>
        <div className="tiny muted" style={{ marginTop: 2 }}>
          {minutes}:{String(rest).padStart(2, '0')} / 0:{duration} · запись ответа
        </div>
      </div>
    </div>
  );
}

export function Review() {
  const { roomId, entryId } = useParams<{ roomId: string; entryId: string }>();
  const navigate = useNavigate();
  const { state, saveGrade, notify } = useApp();
  const room = state.rooms.find((item) => item.id === roomId);
  const entry = room?.participants.find((item) => item.id === entryId);
  const [tab, setTab] = useState<'text' | 'dialog'>('text');
  const [photo, setPhoto] = useState(0);

  const ai = entry?.ai ?? (entry ? generatedAi(entry.ticketNumber, entry.name) : null);
  const [grade, setGrade] = useState<number>(entry?.grade ?? ai?.score ?? 3);
  const [comment, setComment] = useState(entry?.comment ?? '');

  useEffect(() => {
    setTab('text');
    setPhoto(0);
    setGrade(entry?.grade ?? entry?.ai?.score ?? 3);
    setComment(entry?.comment ?? '');
    // Reset the form only when switching to another work.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryId]);

  if (!room || !entry || !ai) {
    return (
      <div className="card">
        <Empty title="Работа не найдена" note="Вернитесь в комнату и выберите другую работу." />
        <div style={{ textAlign: 'center', paddingBottom: 24 }}>
          <Link to="/teacher/rooms" className="btn btn-ghost">
            <ArrowLeft size={16} />
            К комнатам
          </Link>
        </div>
      </div>
    );
  }

  const ticket = state.tickets.find((item) => item.number === entry.ticketNumber);
  const pages = Math.max(entry.photos.length, 1);
  const lines = ai.recognized;
  const activeRoomId = room.id;
  const activeEntryId = entry.id;

  function submitGrade() {
    saveGrade(activeRoomId, activeEntryId, grade, comment);
    notify(`Оценка ${grade} сохранена. Медиа будут удалены, отчёт останется.`);
    navigate(`/teacher/rooms/${activeRoomId}`);
  }

  return (
    <>
      <div className="row" style={{ marginBottom: 14 }}>
        <Link to={`/teacher/rooms/${room.id}`} className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          К комнате
        </Link>
        <span className="tiny muted">/ проверка работы</span>
      </div>

      <div className="page-head">
        <div className="row" style={{ gap: 14 }}>
          <Avatar name={entry.name} size="lg" />
          <div>
            <div className="row" style={{ gap: 10 }}>
              <h1 style={{ fontSize: 24 }}>{entry.name}</h1>
              <Badge tone={entry.status === 'graded' ? 'green' : 'blue'}>
                {statusMeta[entry.status].label}
              </Badge>
            </div>
            <p className="page-sub">
              {room.title} · билет №{entry.ticketNumber} · {entry.photos.length} фото ·{' '}
              {entry.hasAudio ? 'аудиозапись' : 'без аудио'}
            </p>
          </div>
        </div>
        <div className="row">
          <Badge tone="lime" plain>
            <Sparkles size={13} /> ИИ-ассистент
          </Badge>
          <span className="tiny muted">предварительный результат</span>
        </div>
      </div>

      <div className="review-two">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Оригинал работы</div>
              <div className="card-sub">Скан листа от студента</div>
            </div>
            <Badge tone="gray" plain>
              <FileText size={13} /> {pages} {pages === 1 ? 'лист' : 'листа'}
            </Badge>
          </div>
          <div className="card-body">
            <div className="scan-stage">
              <ScanSheet entryName={entry.name} number={photo + 1} lines={lines} />
            </div>
            <div className="row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
              {Array.from({ length: pages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`btn btn-sm ${photo === index ? 'btn-soft' : 'btn-ghost'}`}
                  onClick={() => setPhoto(index)}
                >
                  Лист {index + 1}
                </button>
              ))}
              <span className="tiny muted" style={{ marginLeft: 'auto' }}>
                демо-скан
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Ответ студента</div>
              <div className="card-sub">Распознанный текст и расшифровка диалога</div>
            </div>
            <div className="tabs">
              <button
                type="button"
                className={tab === 'text' ? 'active' : ''}
                onClick={() => setTab('text')}
              >
                Текст
              </button>
              <button
                type="button"
                className={tab === 'dialog' ? 'active' : ''}
                onClick={() => setTab('dialog')}
              >
                Диалог
              </button>
            </div>
          </div>
          <div className="card-body">
            {tab === 'text' ? (
              <div className="transcript">
                <div className="between" style={{ marginBottom: 12 }}>
                  <Badge tone="green" plain>
                    <Check size={13} /> точность 94%
                  </Badge>
                  <span className="tiny muted">найдено ошибок: {ai.errors.length}</span>
                </div>
                {lines.map((line, index) => (
                  <p key={index}>{highlight(line, ai.errors)}</p>
                ))}
                <div className="note warn" style={{ marginTop: 16 }}>
                  <TriangleExclamationPoint size={16} style={{ flex: 'none', marginTop: 1 }} />
                  <div>
                    Подсветка показывает места, на которые обратил внимание ИИ-ассистент.
                    {ai.errors[0] && ` ${ai.errors[0].comment}`}
                  </div>
                </div>
                <div className="tiny muted" style={{ marginTop: 12 }}>
                  Ручная корректировка распознанного текста в прототип не включена — статус этого
                  пункта ТЗ ещё не подтверждён.
                </div>
              </div>
            ) : (
              <div>
                <AudioBar />
                <div style={{ marginTop: 14 }}>
                  {ai.transcript.map((line, index) => (
                    <div className="dialog-line" key={index}>
                      <span className={`dialog-who ${line.who}`}>
                        {line.who === 'teacher' ? 'Преподаватель' : 'Студент'}
                      </span>
                      <span>{line.text}</span>
                    </div>
                  ))}
                </div>
                <div className="note" style={{ marginTop: 14 }}>
                  <Mic size={16} style={{ flex: 'none', marginTop: 1 }} />
                  В демо аудио имитируется. По ТЗ запись удаляется после выставления оценки, отчёт
                  сохраняется.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="review-two" style={{ marginTop: 20 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Предварительный результат</div>
              <div className="card-sub">
                {ticket ? `Билет №${ticket.number} · ${ticket.title}` : 'Сверка с эталоном'}
              </div>
            </div>
            <Badge tone="blue" plain>
              <Sparkles size={13} /> ИИ
            </Badge>
          </div>
          <div className="card-body stack">
            <div className="between" style={{ alignItems: 'flex-end' }}>
              <div>
                <div className="tiny muted" style={{ marginBottom: 4 }}>
                  Рекомендуемая оценка
                </div>
                <div className="score-big">
                  <strong>{ai.score}</strong>
                  <span>/ 5</span>
                </div>
              </div>
              <div style={{ minWidth: 180 }}>
                <div className="between tiny muted" style={{ marginBottom: 6 }}>
                  <span>Покрытие пунктов билета</span>
                  <b style={{ color: 'var(--text)' }}>{ai.coverage}%</b>
                </div>
                <ProgressBar value={ai.coverage} tone={ai.coverage >= 75 ? 'green' : 'amber'} />
              </div>
            </div>

            <div className="note">{ai.summary}</div>

            <div>
              <div className="semibold small" style={{ marginBottom: 6 }}>
                Сверка с эталонным билетом
              </div>
              {ai.checks.map((check) => (
                <div className="check-row" key={check.label}>
                  <span className={`check-dot ${check.ok ? 'ok' : 'bad'}`}>
                    {check.ok ? <Check size={13} /> : <CircleExclamationPoint size={13} />}
                  </span>
                  <div className="grow">
                    <div className={check.ok ? '' : 'semibold'}>{check.label}</div>
                    <div className="tiny muted">{check.note}</div>
                  </div>
                </div>
              ))}
            </div>

            {ticket && (
              <div className="soft-panel">
                <div className="row" style={{ gap: 7, marginBottom: 8 }}>
                  <BookOpen size={15} style={{ color: 'var(--blue)' }} />
                  <span className="semibold small">Эталонные пункты билета</span>
                </div>
                <ol className="ol" style={{ fontSize: 13 }}>
                  {ticket.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Финальная оценка</div>
                <div className="card-sub">Решение принимает преподаватель</div>
              </div>
              {entry.status === 'graded' && (
                <Badge tone="green" plain>
                  <CircleCheckBig size={13} /> выставлена
                </Badge>
              )}
            </div>
            <div className="card-body stack">
              <div>
                <div className="label" style={{ marginBottom: 8 }}>
                  Оценка
                </div>
                <div className="grade-buttons">
                  {[2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`grade-btn${grade === value ? ' active' : ''}`}
                      onClick={() => setGrade(value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <label className="field">
                <span className="label">Комментарий для студента</span>
                <textarea
                  className="textarea"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Что получилось, что стоит доработать..."
                />
              </label>

              <button type="button" className="btn btn-primary btn-block" onClick={submitGrade}>
                <Check size={16} />
                {entry.status === 'graded' ? 'Обновить оценку' : 'Сохранить оценку'}
              </button>

              <div className="tiny muted">
                После сохранения фотографии и аудио удаляются, остаётся структурированный отчёт.
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <div className="row" style={{ marginBottom: 8 }}>
              <span className="stat-icon amber">
                <TriangleExclamationPoint size={17} />
              </span>
              <div className="semibold small">Ограничения прототипа</div>
            </div>
            <div className="tiny muted" style={{ lineHeight: 1.65 }}>
              Распознавание, сверка и рекомендуемая оценка — мок-данные. Пункты ТЗ про ручную
              корректировку текста и расширенный вердикт пока не реализованы.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

