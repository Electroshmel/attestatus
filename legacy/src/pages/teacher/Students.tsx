import { useMemo, useState, type FormEvent } from 'react';
import { GraduationCap, Plus, Search, Users } from 'lucide-react';
import { Avatar, Badge, Empty, Modal, StatCard } from '../../components/ui';
import { useApp } from '../../store/AppStore';

export function Students() {
  const { state, addGroup, addStudent, notify } = useApp();
  const [groupId, setGroupId] = useState(state.groups[0]?.id ?? '');
  const [query, setQuery] = useState('');
  const [groupOpen, setGroupOpen] = useState(false);
  const [studentOpen, setStudentOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [program, setProgram] = useState('');
  const [course, setCourse] = useState(1);
  const [studentName, setStudentName] = useState('');
  const [studentGroup, setStudentGroup] = useState(groupId);

  const currentGroup = state.groups.find((group) => group.id === groupId);
  const groupStudents = useMemo(
    () =>
      state.students.filter(
        (student) =>
          student.groupId === groupId && student.name.toLowerCase().includes(query.toLowerCase().trim()),
      ),
    [state.students, groupId, query],
  );

  function submitGroup(event: FormEvent) {
    event.preventDefault();
    addGroup({ name: groupName.trim(), program: program.trim(), course });
    setGroupOpen(false);
    setGroupName('');
    setProgram('');
    notify('Группа добавлена');
  }

  function submitStudent(event: FormEvent) {
    event.preventDefault();
    addStudent({ name: studentName.trim(), groupId: studentGroup });
    setStudentOpen(false);
    setStudentName('');
    notify('Студент добавлен');
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Группы и студенты</h1>
          <p className="page-sub">
            Справочники для комнат экзамена. Студенты также могут войти по PIN без списка.
          </p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-ghost" onClick={() => setGroupOpen(true)}>
            <Users size={16} />
            Новая группа
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setStudentGroup(groupId);
              setStudentOpen(true);
            }}
          >
            <Plus size={17} />
            Добавить студента
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 22 }}>
        <StatCard label="Групп" value={state.groups.length} note="в справочнике" icon={<Users size={18} />} />
        <StatCard label="Студентов" value={state.students.length} note="во всех группах" icon={<GraduationCap size={18} />} tone="green" />
        <StatCard
          label="В выбранной группе"
          value={groupStudents.length}
          note={currentGroup ? currentGroup.name : '—'}
          icon={<Users size={18} />}
          tone="amber"
        />
      </div>

      <div className="students-grid">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Группы</div>
              <div className="card-sub">Выберите группу</div>
            </div>
          </div>
          <div className="card-body" style={{ paddingTop: 10 }}>
            <div className="group-list">
              {state.groups.map((group) => {
                const count = state.students.filter((student) => student.groupId === group.id).length;
                return (
                  <button
                    key={group.id}
                    type="button"
                    className={`group-item${group.id === groupId ? ' active' : ''}`}
                    onClick={() => setGroupId(group.id)}
                  >
                    <span className="stat-icon" style={{ width: 32, height: 32, borderRadius: 9 }}>
                      <Users size={15} />
                    </span>
                    <span>
                      <span className="semibold small" style={{ display: 'block' }}>
                        {group.name}
                      </span>
                      <span className="tiny muted">{group.course} курс</span>
                    </span>
                    <span className="count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">
                {currentGroup ? `${currentGroup.name} · ${currentGroup.program}` : 'Студенты'}
              </div>
              <div className="card-sub">{groupStudents.length} студентов</div>
            </div>
            <div style={{ position: 'relative', width: 230, maxWidth: '100%' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 11, top: 12, color: 'var(--muted-2)' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 34, height: 40 }}
                placeholder="Поиск по ФИО"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Студент</th>
                  <th>Группа</th>
                  <th>Экзаменов</th>
                  <th>Средний балл</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {groupStudents.map((student) => {
                  const results = state.rooms
                    .flatMap((room) => room.participants)
                    .filter((entry) => entry.name === student.name && entry.grade);
                  const average = results.length
                    ? results.reduce((sum, entry) => sum + (entry.grade ?? 0), 0) / results.length
                    : 0;
                  return (
                    <tr key={student.id}>
                      <td>
                        <div className="row">
                          <Avatar name={student.name} />
                          <span className="semibold">{student.name}</span>
                        </div>
                      </td>
                      <td>{currentGroup?.name ?? '—'}</td>
                      <td className="num">{results.length}</td>
                      <td className="num">{average ? average.toFixed(1) : '—'}</td>
                      <td>
                        <Badge tone="green">Активен</Badge>
                      </td>
                    </tr>
                  );
                })}
                {!groupStudents.length && (
                  <tr>
                    <td colSpan={5}>
                      <Empty title="Студентов нет" note="Добавьте студента или измените поиск." icon={<GraduationCap size={22} />} />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={groupOpen}
        onClose={() => setGroupOpen(false)}
        title="Новая группа"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setGroupOpen(false)}>
              Отмена
            </button>
            <button type="submit" form="new-group" className="btn btn-primary">
              Создать
            </button>
          </>
        }
      >
        <form id="new-group" className="stack" onSubmit={submitGroup}>
          <div className="form-grid">
            <label className="field">
              <span className="label">Название</span>
              <input
                className="input"
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="ИС-23"
                required
              />
            </label>
            <label className="field">
              <span className="label">Курс</span>
              <select
                className="select"
                value={course}
                onChange={(event) => setCourse(Number(event.target.value))}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option value={value} key={value}>
                    {value} курс
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span className="label">Направление</span>
            <input
              className="input"
              value={program}
              onChange={(event) => setProgram(event.target.value)}
              placeholder="Информационные системы"
              required
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={studentOpen}
        onClose={() => setStudentOpen(false)}
        title="Новый студент"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setStudentOpen(false)}>
              Отмена
            </button>
            <button type="submit" form="new-student" className="btn btn-primary">
              Добавить
            </button>
          </>
        }
      >
        <form id="new-student" className="stack" onSubmit={submitStudent}>
          <label className="field">
            <span className="label">ФИО</span>
            <input
              className="input"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              placeholder="Иванов Иван"
              required
            />
          </label>
          <label className="field">
            <span className="label">Группа</span>
            <select
              className="select"
              value={studentGroup}
              onChange={(event) => setStudentGroup(event.target.value)}
            >
              {state.groups.map((group) => (
                <option value={group.id} key={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
          <div className="note">
            <GraduationCap size={17} style={{ flex: 'none', marginTop: 1 }} />
            Студент также может войти в комнату по PIN, указав ФИО и номер билета вручную.
          </div>
        </form>
      </Modal>
    </>
  );
}

