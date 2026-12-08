import { useMemo, useState, type FormEvent } from 'react';
import { BookOpen, Check, Plus, Search } from 'lucide-react';
import { Badge, Empty, Modal } from '../../components/ui';
import { useApp } from '../../store/AppStore';

export function Tickets() {
  const { state, addTicket, notify } = useApp();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(state.tickets[0]?.id ?? '');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState('');
  const [points, setPoints] = useState('');

  const filtered = useMemo(
    () =>
      state.tickets.filter((ticket) => {
        const haystack = `${ticket.number} ${ticket.title} ${ticket.questions.join(' ')}`.toLowerCase();
        return haystack.includes(query.toLowerCase().trim());
      }),
    [state.tickets, query],
  );

  const ticket = state.tickets.find((item) => item.id === selected) ?? filtered[0];

  function submit(event: FormEvent) {
    event.preventDefault();
    const questionList = questions
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const pointList = points
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (!questionList.length || !pointList.length) {
      notify('Добавьте хотя бы один вопрос и один эталонный пункт', 'warn');
      return;
    }
    addTicket({ title: title.trim(), questions: questionList, points: pointList });
    setOpen(false);
    setTitle('');
    setQuestions('');
    setPoints('');
    notify('Билет добавлен в банк');
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Банк экзаменационных билетов</h1>
          <p className="page-sub">
            Вопросы и эталонные планы, с которыми ИИ сверяет письменный и устный ответ.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={17} />
          Добавить билет
        </button>
      </div>

      <div className="ticket-detail">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Все билеты</div>
              <div className="card-sub">{state.tickets.length} билетов в банке</div>
            </div>
            <div style={{ position: 'relative', width: 220, maxWidth: '100%' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 11, top: 12, color: 'var(--muted-2)' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 34, height: 40 }}
                placeholder="Поиск по билетам"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 60 }}>№</th>
                  <th>Тема</th>
                  <th>Вопросы</th>
                  <th>Эталон</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className={`ticket-row${ticket?.id === item.id ? ' selected' : ''}`}
                    onClick={() => setSelected(item.id)}
                  >
                    <td className="mono semibold">{String(item.number).padStart(2, '0')}</td>
                    <td>
                      <div className="semibold">{item.title}</div>
                      <div className="tiny muted">{item.questions[0]}</div>
                    </td>
                    <td className="num">{item.questions.length}</td>
                    <td className="num">{item.points.length}</td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr>
                    <td colSpan={4}>
                      <Empty title="Ничего не найдено" note="Попробуйте другой запрос." icon={<Search size={22} />} />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {ticket ? (
          <div className="stack">
            <div className="card card-pad">
              <div className="between" style={{ marginBottom: 12 }}>
                <Badge tone="blue" plain>
                  Билет {String(ticket.number).padStart(2, '0')}
                </Badge>
                <span className="tiny muted">{ticket.questions.length} вопроса</span>
              </div>
              <h2 style={{ fontSize: 19, marginBottom: 16 }}>{ticket.title}</h2>
              <div className="label" style={{ marginBottom: 8 }}>
                Вопросы в билете
              </div>
              <ol className="ol">
                {ticket.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ol>
              <hr className="divider" style={{ margin: '18px 0' }} />
              <div className="row" style={{ gap: 7, marginBottom: 8 }}>
                <Check size={15} style={{ color: 'var(--green)' }} />
                <span className="label">Эталонные пункты для сверки</span>
              </div>
              <ol className="ol" style={{ fontSize: 13 }}>
                {ticket.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ol>
            </div>
            <div className="note">
              <BookOpen size={17} style={{ flex: 'none', marginTop: 1 }} />
              Сверка ответа с эталоном выполняется ИИ-модулем. В прототипе результат
              демонстрационный, реальная модель не подключена.
            </div>
          </div>
        ) : (
          <div className="card">
            <Empty title="Билет не выбран" icon={<BookOpen size={22} />} />
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Новый билет"
        subtitle="Номер присвоится автоматически по порядку."
        wide
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Отмена
            </button>
            <button type="submit" form="new-ticket" className="btn btn-primary">
              Добавить билет
            </button>
          </>
        }
      >
        <form id="new-ticket" className="stack" onSubmit={submit}>
          <label className="field">
            <span className="label">Тема билета</span>
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Например, Транзакции и свойства ACID"
              required
            />
          </label>
          <div className="form-grid">
            <label className="field">
              <span className="label">Вопросы (по одному на строку)</span>
              <textarea
                className="textarea"
                value={questions}
                onChange={(event) => setQuestions(event.target.value)}
                placeholder={'Что такое транзакция\nСвойства ACID\nУровни изоляции'}
              />
            </label>
            <label className="field">
              <span className="label">Эталонные пункты (по одному на строку)</span>
              <textarea
                className="textarea"
                value={points}
                onChange={(event) => setPoints(event.target.value)}
                placeholder={'Определение транзакции\nACID\nУровни изоляции и аномалии'}
              />
            </label>
          </div>
        </form>
      </Modal>
    </>
  );
}

