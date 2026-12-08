export type EntryStatus = 'waiting' | 'approved' | 'submitted' | 'graded' | 'rejected';
export type RoomStatus = 'active' | 'finished';

export interface Group {
  id: string;
  name: string;
  program: string;
  course: number;
}

export interface Student {
  id: string;
  name: string;
  groupId: string;
}

export interface Ticket {
  id: string;
  number: number;
  title: string;
  questions: string[];
  points: string[];
}

export interface PhotoItem {
  id: string;
  name: string;
}

export interface AiCheck {
  label: string;
  ok: boolean;
  note: string;
}

export interface DialogLine {
  who: 'teacher' | 'student';
  text: string;
}

export interface AiReview {
  score: number;
  coverage: number;
  summary: string;
  recognized: string[];
  errors: { phrase: string; comment: string }[];
  transcript: DialogLine[];
  checks: AiCheck[];
}

export interface QueueEntry {
  id: string;
  studentId?: string;
  name: string;
  ticketNumber: number;
  status: EntryStatus;
  photos: PhotoItem[];
  hasAudio: boolean;
  joinedAt: string;
  submittedAt?: string;
  ai?: AiReview;
  grade?: number;
  comment?: string;
}

export interface Room {
  id: string;
  code: string;
  title: string;
  discipline: string;
  groupId: string;
  status: RoomStatus;
  createdAt: string;
  participants: QueueEntry[];
}

export interface ResultRecord {
  id: string;
  groupId: string;
  studentName: string;
  ticketNumber: number;
  grade: number;
  date: string;
}

export interface DemoState {
  groups: Group[];
  students: Student[];
  tickets: Ticket[];
  rooms: Room[];
  history: ResultRecord[];
  teacher: { name: string; email: string };
}

export const DEMO_PIN = '312167';

export const statusMeta: Record<EntryStatus, { label: string; badge: string }> = {
  waiting: { label: 'Ожидает', badge: 'badge-amber' },
  approved: { label: 'В комнате', badge: 'badge-blue' },
  submitted: { label: 'На проверке', badge: 'badge-blue' },
  graded: { label: 'Оценён', badge: 'badge-green' },
  rejected: { label: 'Отклонён', badge: 'badge-red' },
};

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(iso),
  );
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

const aiAnna: AiReview = {
  score: 4,
  coverage: 78,
  summary:
    'Ответ в целом раскрывает тему распределённых БД: верно описаны шардирование, репликация и CAP. Не хватает примера выбора компромисса и ограничений двухфазного коммита. Рекомендуемая оценка — 4.',
  recognized: [
    'Билет №12. Распределённые базы данных',
    '1. Горизонтальное масштабирование — разбиение данных по узлам (шардирование). Вертикальное — увеличение ресурсов одного узла.',
    '2. CAP-теорема: в распределённой системе нельзя одновременно обеспечить согласованность, доступность и устойчивость к разделению.',
    '3. При репликации master-slave запись идёт на master, чтение может идти со slave-узлов.',
    '4. Для согласованности используется двухфазный коммит (2PC).',
    'Вывод: система обеспечивает eventual consistency.',
  ],
  errors: [
    {
      phrase: 'двухфазный коммит (2PC)',
      comment: 'Не указано, что 2PC не спасает от отказа координатора и блокировок.',
    },
    {
      phrase: 'нельзя одновременно обеспечить',
      comment: 'Формулировка CAP неточная: выбор делается между согласованностью и доступностью при сетевом разделении.',
    },
  ],
  transcript: [
    { who: 'teacher', text: 'Чем шардирование отличается от репликации?' },
    {
      who: 'student',
      text: 'Шардирование делит данные между узлами, а репликация хранит копии одних и тех же данных на нескольких узлах.',
    },
    { who: 'teacher', text: 'Что происходит с системой при сетевом разделении?' },
    {
      who: 'student',
      text: 'Приходится выбирать: либо отвечать на запросы, либо сохранять строгую согласованность. Мы выбираем доступность и eventual consistency.',
    },
    { who: 'teacher', text: 'Приведите пример, где это критично.' },
    { who: 'student', text: 'Наверное, банковские переводы... но там как раз нужна строгая согласованность.' },
  ],
  checks: [
    { label: 'Понятие шардирования', ok: true, note: 'Раскрыто верно' },
    { label: 'Репликация master-slave', ok: true, note: 'Описана корректно' },
    { label: 'CAP-теорема', ok: true, note: 'Есть, но формулировка неточная' },
    { label: 'Ограничения 2PC', ok: false, note: 'Не раскрыты' },
    { label: 'Практический пример', ok: false, note: 'Отсутствует' },
  ],
};

function generatedAi(ticketNumber: number, name: string): AiReview {
  return {
    score: 3,
    coverage: 61,
    summary: `Работа студента ${name} по билету №${ticketNumber} содержит основные определения, но часть пунктов раскрыта поверхностно. Недостаточно примеров и выводов. Рекомендуемая оценка — 3.`,
    recognized: [
      `Билет №${ticketNumber}. Письменный ответ`,
      '1. Дано определение основного понятия и перечислены ключевые свойства.',
      '2. Приведена классификация, однако примеры не указаны.',
      '3. Сделан краткий вывод по теме.',
    ],
    errors: [
      { phrase: 'перечислены ключевые свойства', comment: 'Список неполный: пропущены ограничения целостности.' },
    ],
    transcript: [
      { who: 'teacher', text: 'Расскажите, как вы понимаете основную тему билета.' },
      { who: 'student', text: 'Это механизм, который позволяет хранить и обрабатывать данные согласованно.' },
      { who: 'teacher', text: 'Можете привести пример?' },
      { who: 'student', text: 'Затрудняюсь привести конкретный пример.' },
    ],
    checks: [
      { label: 'Основные определения', ok: true, note: 'Даны' },
      { label: 'Классификация', ok: true, note: 'Есть, без примеров' },
      { label: 'Пример из практики', ok: false, note: 'Отсутствует' },
      { label: 'Вывод', ok: true, note: 'Краткий' },
    ],
  };
}

export const initialState: DemoState = {
  teacher: { name: 'Администратор системы', email: 'admin@university.ru' },
  groups: [
    { id: 'g1', name: 'ИС-21', program: 'Информационные системы', course: 3 },
    { id: 'g2', name: 'ПИ-22', program: 'Прикладная информатика', course: 2 },
    { id: 'g3', name: 'ЭК-20', program: 'Экономика', course: 4 },
  ],
  students: [
    { id: 's1', name: 'Анна Смирнова', groupId: 'g1' },
    { id: 's2', name: 'Кирилл Волков', groupId: 'g1' },
    { id: 's3', name: 'Мария Кузнецова', groupId: 'g1' },
    { id: 's4', name: 'Дмитрий Орлов', groupId: 'g1' },
    { id: 's5', name: 'Илья Соколов', groupId: 'g1' },
    { id: 's6', name: 'Полина Гусева', groupId: 'g1' },
    { id: 's7', name: 'Артём Лебедев', groupId: 'g1' },
    { id: 's8', name: 'Софья Морозова', groupId: 'g2' },
    { id: 's9', name: 'Никита Павлов', groupId: 'g2' },
    { id: 's10', name: 'Виктория Зайцева', groupId: 'g3' },
  ],
  tickets: [
    {
      id: 't1',
      number: 1,
      title: 'Реляционная модель и нормальные формы',
      questions: ['Определение 1НФ, 2НФ и 3НФ', 'Пример декомпозиции отношения', 'Аномалии вставки и удаления'],
      points: ['Определения', 'Пример декомпозиции', 'Аномалии и их устранение'],
    },
    {
      id: 't2',
      number: 2,
      title: 'Транзакции и свойства ACID',
      questions: ['Что такое транзакция', 'Свойства ACID', 'Уровни изоляции'],
      points: ['Определение транзакции', 'ACID', 'Уровни изоляции и аномалии'],
    },
    {
      id: 't3',
      number: 3,
      title: 'Индексы и оптимизация запросов',
      questions: ['Виды индексов', 'Как индекс влияет на план запроса', 'Когда индекс не используется'],
      points: ['B-tree и hash', 'План запроса', 'Ограничения применимости'],
    },
    {
      id: 't4',
      number: 4,
      title: 'SQL: соединения и агрегация',
      questions: ['Виды JOIN', 'Разница между WHERE и HAVING', 'Агрегатные функции'],
      points: ['INNER/LEFT/RIGHT/FULL', 'Порядок выполнения', 'GROUP BY'],
    },
    {
      id: 't5',
      number: 5,
      title: 'Репликация и отказоустойчивость',
      questions: ['Синхронная и асинхронная репликация', 'Роль master и slave', 'Сценарии отказа'],
      points: ['Виды репликации', 'Переключение при отказе', 'Потеря данных'],
    },
    {
      id: 't6',
      number: 6,
      title: 'NoSQL и выбор модели данных',
      questions: ['Типы NoSQL-хранилищ', 'Когда выбирать NoSQL', 'Согласованность в NoSQL'],
      points: ['Key-value, document, column, graph', 'Критерии выбора', 'CAP-компромиссы'],
    },
    {
      id: 't7',
      number: 7,
      title: 'Проектирование ER-диаграмм',
      questions: ['Сущности и связи', 'Кардинальность', 'Переход к реляционной схеме'],
      points: ['Обозначения ER', '1:1, 1:N, M:N', 'Внешние ключи'],
    },
    {
      id: 't8',
      number: 8,
      title: 'Ограничения целостности и ключи',
      questions: ['Первичный и внешний ключ', 'UNIQUE и CHECK', 'Каскадные операции'],
      points: ['Определения ключей', 'Ограничения', 'ON DELETE / ON UPDATE'],
    },
    {
      id: 't9',
      number: 9,
      title: 'Хранимые процедуры и триггеры',
      questions: ['Зачем нужны процедуры', 'Триггеры BEFORE и AFTER', 'Риски использования'],
      points: ['Процедуры', 'Триггеры', 'Отладка и производительность'],
    },
    {
      id: 't10',
      number: 10,
      title: 'Резервное копирование и восстановление',
      questions: ['Полное и инкрементальное копирование', 'Point-in-time recovery', 'Проверка восстановления'],
      points: ['Виды бэкапов', 'WAL и PITR', 'Регламент проверки'],
    },
    {
      id: 't11',
      number: 11,
      title: 'Безопасность и разграничение доступа',
      questions: ['Роли и привилегии', 'SQL-инъекции', 'Аудит доступа'],
      points: ['GRANT/REVOKE', 'Параметризация запросов', 'Журналирование'],
    },
    {
      id: 't12',
      number: 12,
      title: 'Распределённые базы данных',
      questions: ['Шардирование и репликация', 'CAP-теорема', 'Механизмы согласованности'],
      points: ['Шардирование', 'CAP', '2PC и кворумы'],
    },
  ],
  rooms: [
    {
      id: 'r1',
      code: DEMO_PIN,
      title: 'Экзамен по базам данных',
      discipline: 'Базы данных',
      groupId: 'g1',
      status: 'active',
      createdAt: '2026-12-07T09:30:00',
      participants: [
        {
          id: 'e1',
          studentId: 's1',
          name: 'Анна Смирнова',
          ticketNumber: 12,
          status: 'submitted',
          photos: [
            { id: 'p1', name: 'Лист 1.jpg' },
            { id: 'p2', name: 'Лист 2.jpg' },
            { id: 'p3', name: 'Лист 3.jpg' },
            { id: 'p4', name: 'Лист 4.jpg' },
          ],
          hasAudio: true,
          joinedAt: '2026-12-07T09:41:00',
          submittedAt: '2026-12-07T10:18:00',
          ai: aiAnna,
        },
        {
          id: 'e2',
          studentId: 's2',
          name: 'Кирилл Волков',
          ticketNumber: 7,
          status: 'waiting',
          photos: [],
          hasAudio: false,
          joinedAt: '2026-12-07T10:02:00',
        },
        {
          id: 'e3',
          studentId: 's3',
          name: 'Мария Кузнецова',
          ticketNumber: 3,
          status: 'approved',
          photos: [],
          hasAudio: false,
          joinedAt: '2026-12-07T09:55:00',
        },
        {
          id: 'e4',
          studentId: 's4',
          name: 'Дмитрий Орлов',
          ticketNumber: 9,
          status: 'waiting',
          photos: [],
          hasAudio: false,
          joinedAt: '2026-12-07T10:07:00',
        },
        {
          id: 'e5',
          studentId: 's5',
          name: 'Илья Соколов',
          ticketNumber: 12,
          status: 'graded',
          photos: [
            { id: 'p5', name: 'Лист 1.jpg' },
            { id: 'p6', name: 'Лист 2.jpg' },
          ],
          hasAudio: true,
          joinedAt: '2026-12-07T09:34:00',
          submittedAt: '2026-12-07T09:58:00',
          ai: generatedAi(12, 'Илья Соколов'),
          grade: 4,
          comment: 'Ответ уверенный, но пример с кворумом стоит доработать.',
        },
      ],
    },
    {
      id: 'r2',
      code: '731204',
      title: 'Экзамен по SQL',
      discipline: 'Базы данных',
      groupId: 'g2',
      status: 'finished',
      createdAt: '2026-11-28T10:00:00',
      participants: [
        {
          id: 'e21',
          studentId: 's8',
          name: 'Софья Морозова',
          ticketNumber: 4,
          status: 'graded',
          photos: [{ id: 'p21', name: 'Лист 1.jpg' }],
          hasAudio: true,
          joinedAt: '2026-11-28T10:06:00',
          submittedAt: '2026-11-28T10:44:00',
          ai: generatedAi(4, 'Софья Морозова'),
          grade: 5,
        },
        {
          id: 'e22',
          studentId: 's9',
          name: 'Никита Павлов',
          ticketNumber: 8,
          status: 'graded',
          photos: [{ id: 'p22', name: 'Лист 1.jpg' }],
          hasAudio: true,
          joinedAt: '2026-11-28T10:11:00',
          submittedAt: '2026-11-28T10:51:00',
          ai: generatedAi(8, 'Никита Павлов'),
          grade: 3,
        },
      ],
    },
    {
      id: 'r3',
      code: '905117',
      title: 'Промежуточный контроль',
      discipline: 'Базы данных',
      groupId: 'g1',
      status: 'finished',
      createdAt: '2026-11-14T09:00:00',
      participants: [
        {
          id: 'e31',
          studentId: 's6',
          name: 'Полина Гусева',
          ticketNumber: 2,
          status: 'graded',
          photos: [{ id: 'p31', name: 'Лист 1.jpg' }],
          hasAudio: true,
          joinedAt: '2026-11-14T09:05:00',
          submittedAt: '2026-11-14T09:36:00',
          ai: generatedAi(2, 'Полина Гусева'),
          grade: 4,
        },
        {
          id: 'e32',
          studentId: 's7',
          name: 'Артём Лебедев',
          ticketNumber: 5,
          status: 'graded',
          photos: [{ id: 'p32', name: 'Лист 1.jpg' }],
          hasAudio: true,
          joinedAt: '2026-11-14T09:08:00',
          submittedAt: '2026-11-14T09:52:00',
          ai: generatedAi(5, 'Артём Лебедев'),
          grade: 5,
        },
      ],
    },
  ],
  history: [
    { id: 'h1', groupId: 'g1', studentName: 'Полина Гусева', ticketNumber: 2, grade: 4, date: '2026-11-14' },
    { id: 'h2', groupId: 'g1', studentName: 'Артём Лебедев', ticketNumber: 5, grade: 5, date: '2026-11-14' },
    { id: 'h3', groupId: 'g2', studentName: 'Софья Морозова', ticketNumber: 4, grade: 5, date: '2026-11-28' },
    { id: 'h4', groupId: 'g2', studentName: 'Никита Павлов', ticketNumber: 8, grade: 3, date: '2026-11-28' },
    { id: 'h5', groupId: 'g1', studentName: 'Илья Соколов', ticketNumber: 12, grade: 4, date: '2026-12-07' },
  ],
};

export { generatedAi };
