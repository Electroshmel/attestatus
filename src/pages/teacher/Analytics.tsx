import { useMemo, useState } from 'react';
import { ChartColumn, CircleCheckBig, Download, GraduationCap, TrendingUp, TriangleExclamationPoint } from 'lucide-react';
import { Badge, Empty, ProgressBar, StatCard } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { formatDate, type ResultRecord } from '../../data/mock';

export function Analytics() {
  const { state, notify } = useApp();
  const [groupId, setGroupId] = useState('all');

  const allResults = useMemo(() => {
    const map = new Map<string, ResultRecord>();
    for (const item of state.history) {
      map.set(item.id, item);
    }
    for (const room of state.rooms) {
      const date = room.createdAt.slice(0, 10);
      for (const entry of room.participants) {
        if (entry.status !== 'graded' || !entry.grade) continue;
        const key = `${room.groupId}|${entry.name}|${entry.ticketNumber}|${date}`;
        if ([...map.values()].some((item) => `${item.groupId}|${item.studentName}|${item.ticketNumber}|${item.date}` === key)) {
          continue;
        }
        map.set(key, {
          id: key,
          groupId: room.groupId,
          studentName: entry.name,
          ticketNumber: entry.ticketNumber,
          grade: entry.grade,
          date,
        });
      }
    }
    return [...map.values()];
  }, [state]);

  const results = useMemo(
    () => (groupId === 'all' ? allResults : allResults.filter((item) => item.groupId === groupId)),
    [allResults, groupId],
  );

  const average = results.length
    ? results.reduce((sum, item) => sum + item.grade, 0) / results.length
    : 0;
  const excellent = results.filter((item) => item.grade === 5).length;
  const problems = results.filter((item) => item.grade <= 3).length;
  const finishedRooms = state.rooms.filter((room) => room.status === 'finished').length;

  const byGroup = state.groups.map((group) => {
    const groupResults = allResults.filter((item) => item.groupId === group.id);
    const avg = groupResults.length
      ? groupResults.reduce((sum, item) => sum + item.grade, 0) / groupResults.length
      : 0;
    return { group, count: groupResults.length, avg };
  });

  const distribution = [2, 3, 4, 5].map((grade) => ({
    grade,
    count: results.filter((item) => item.grade === grade).length,
  }));
  const maxCount = Math.max(1, ...distribution.map((item) => item.count));

  const byTicket = useMemo(() => {
    const map = new Map<number, number[]>();
    for (const item of results) {
      const list = map.get(item.ticketNumber) ?? [];
      list.push(item.grade);
      map.set(item.ticketNumber, list);
    }
    return [...map.entries()]
      .map(([number, grades]) => ({
        number,
        count: grades.length,
        avg: grades.reduce((sum, grade) => sum + grade, 0) / grades.length,
        title: state.tickets.find((ticket) => ticket.number === number)?.title ?? `Билет №${number}`,
      }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 5);
  }, [results, state.tickets]);

  function exportCsv() {
    const header = 'Дата;Группа;Студент;Билет;Оценка';
    const rows = results.map((item) => {
      const group = state.groups.find((entry) => entry.id === item.groupId)?.name ?? '';
      return [item.date, group, item.studentName, item.ticketNumber, item.grade].join(';');
    });
    const blob = new Blob([`\uFEFF${[header, ...rows].join('\r\n')}`], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'attestatus-vedomost.csv';
    link.click();
    URL.revokeObjectURL(url);
    notify('Ведомость выгружена (CSV, демо)');
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Аналитика и отчётность</h1>
          <p className="page-sub">
            Успеваемость по группам, студентам и билетам. Выгрузка итоговых оценок.
          </p>
        </div>
        <div className="row">
          <select className="select" style={{ width: 190 }} value={groupId} onChange={(event) => setGroupId(event.target.value)}>
            <option value="all">Все группы</option>
            {state.groups.map((group) => (
              <option value={group.id} key={group.id}>
                {group.name}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" onClick={exportCsv}>
            <Download size={16} />
            Выгрузить ведомость
          </button>
        </div>
      </div>

      <div className="stats-grid stats-5" style={{ marginBottom: 22 }}>
        <StatCard label="Оценённых работ" value={results.length} note="в выбранном срезе" icon={<GraduationCap size={18} />} />
        <StatCard label="Средний балл" value={average ? average.toFixed(1) : '—'} note="по всем билетам" icon={<TrendingUp size={18} />} tone="green" />
        <StatCard label="На «5»" value={excellent} note={`${results.length ? Math.round((excellent / results.length) * 100) : 0}% работ`} icon={<ChartColumn size={18} />} tone="green" />
        <StatCard label="Проблемные" value={problems} note="оценки 2–3" icon={<TriangleExclamationPoint size={18} />} tone="amber" />
        <StatCard label="Проведено экзаменов" value={finishedRooms} note="комнаты завершены" icon={<CircleCheckBig size={18} />} tone="green" />
      </div>

      <div className="analytics-grid">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Средний балл по группам</div>
              <div className="card-sub">По всем проведённым экзаменам</div>
            </div>
          </div>
          <div className="card-body">
            <div className="bar-chart">
              {byGroup.map((item) => (
                <div className="bar-col" key={item.group.id}>
                  <div
                    className="bar"
                    style={{ height: `${Math.max(4, (item.avg / 5) * 100)}%`, opacity: item.count ? 1 : 0.35 }}
                  >
                    <span>{item.count ? item.avg.toFixed(1) : '—'}</span>
                  </div>
                  <div className="bar-label">
                    {item.group.name}
                    <div className="tiny muted">{item.count} работ</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Распределение оценок</div>
              <div className="card-sub">Сколько работ получили каждый балл</div>
            </div>
          </div>
          <div className="card-body stack-sm">
            {distribution.map((item) => (
              <div className="dist-row" key={item.grade}>
                <b>{item.grade}</b>
                <ProgressBar value={(item.count / maxCount) * 100} tone={item.grade >= 4 ? 'green' : item.grade === 3 ? 'amber' : 'blue'} />
                <b>{item.count}</b>
              </div>
            ))}
            <div className="note" style={{ marginTop: 8 }}>
              <ChartColumn size={16} style={{ flex: 'none', marginTop: 1 }} />
              Данные агрегируются из завершённых комнат и истории экзаменов.
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-grid" style={{ marginTop: 20 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Сложные билеты</div>
              <div className="card-sub">Наименьший средний балл</div>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Билет</th>
                  <th>Тема</th>
                  <th>Работ</th>
                  <th>Средний</th>
                </tr>
              </thead>
              <tbody>
                {byTicket.map((item) => (
                  <tr key={item.number}>
                    <td className="mono semibold">№{item.number}</td>
                    <td className="small">{item.title}</td>
                    <td className="num">{item.count}</td>
                    <td>
                      <Badge tone={item.avg < 3.5 ? 'amber' : item.avg < 4.5 ? 'blue' : 'green'}>
                        {item.avg.toFixed(1)}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {!byTicket.length && (
                  <tr>
                    <td colSpan={4}>
                      <Empty title="Нет данных" note="Оценки появятся после проверки работ." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Ведомость</div>
              <div className="card-sub">Финальные оценки по всем экзаменам</div>
            </div>
            <span className="tiny muted">{results.length} записей</span>
          </div>
          <div className="table-wrap" style={{ maxHeight: 360, overflowY: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Студент</th>
                  <th>Группа</th>
                  <th>Билет</th>
                  <th>Оценка</th>
                </tr>
              </thead>
              <tbody>
                {[...results]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((item) => (
                    <tr key={item.id}>
                      <td className="small muted">{formatDate(item.date)}</td>
                      <td className="semibold small">{item.studentName}</td>
                      <td className="small">
                        {state.groups.find((group) => group.id === item.groupId)?.name ?? '—'}
                      </td>
                      <td className="num">№{item.ticketNumber}</td>
                      <td>
                        <Badge tone={item.grade >= 4 ? 'green' : item.grade === 3 ? 'amber' : 'red'}>
                          {item.grade}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                {!results.length && (
                  <tr>
                    <td colSpan={5}>
                      <Empty title="Нет оценок" note="Выберите другую группу или завершите экзамен." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="note" style={{ marginTop: 20 }}>
        <Download size={17} style={{ flex: 'none', marginTop: 1 }} />
        По ТЗ выгрузка формируется в Excel. В прототипе скачивается CSV с разделителем «;» — файл
        открывается в Excel без настроек.
      </div>
    </>
  );
}

