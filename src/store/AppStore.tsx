import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  generatedAi,
  initialState,
  type DemoState,
  type PhotoItem,
  type Room,
  type Student,
  type Ticket,
} from '../data/mock';

const STORAGE_KEY = 'attestatus.demo.v1';

interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'warn';
}

interface AppContextValue {
  state: DemoState;
  toast: Toast | null;
  notify: (text: string, tone?: 'ok' | 'warn') => void;
  dismissToast: () => void;
  activeRoom: Room | undefined;
  createRoom: (input: { title: string; discipline: string; groupId: string }) => Room;
  finishRoom: (roomId: string) => void;
  approveEntry: (roomId: string, entryId: string) => void;
  rejectEntry: (roomId: string, entryId: string) => void;
  joinRoom: (code: string, name: string, ticketNumber: number) => { roomId: string; entryId: string } | null;
  submitMaterials: (
    roomId: string,
    entryId: string,
    photos: PhotoItem[],
    hasAudio: boolean,
  ) => void;
  saveGrade: (roomId: string, entryId: string, grade: number, comment: string) => void;
  addTicket: (input: { title: string; questions: string[]; points: string[] }) => void;
  addGroup: (input: { name: string; program: string; course: number }) => void;
  addStudent: (input: { name: string; groupId: string }) => void;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as DemoState;
    if (!parsed?.rooms || !parsed?.tickets) return initialState;
    // Migrate the old demo teacher account to the new admin account.
    if (parsed.teacher?.email === 'e.petrova@university.ru') {
      parsed.teacher = initialState.teacher;
    }
    // Migrate the old demo room PIN to the new one.
    const legacyPins = ['482915', '111111'];
    parsed.rooms = parsed.rooms.map((room) =>
      legacyPins.includes(room.code) ? { ...room, code: initialState.rooms[0].code } : room,
    );
    return parsed;
  } catch {
    return initialState;
  }
}

function saveState(state: DemoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode); the demo still works in memory.
  }
}

function mapEntry(
  state: DemoState,
  roomId: string,
  entryId: string,
  update: (entry: Room['participants'][number]) => Room['participants'][number],
): DemoState {
  return {
    ...state,
    rooms: state.rooms.map((room) =>
      room.id === roomId
        ? {
            ...room,
            participants: room.participants.map((entry) => (entry.id === entryId ? update(entry) : entry)),
          }
        : room,
    ),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState);
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const notify = useCallback((text: string, tone: 'ok' | 'warn' = 'ok') => {
    setToast({ id: Date.now(), text, tone });
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const createRoom = useCallback(
    (input: { title: string; discipline: string; groupId: string }) => {
      let code = String(Math.floor(100000 + Math.random() * 900000));
      const used = new Set(state.rooms.map((room) => room.code));
      let guard = 0;
      while (used.has(code) && guard < 50) {
        code = String(Math.floor(100000 + Math.random() * 900000));
        guard += 1;
      }
      const room: Room = {
        id: uid('r'),
        code,
        title: input.title,
        discipline: input.discipline,
        groupId: input.groupId,
        status: 'active',
        createdAt: new Date().toISOString(),
        participants: [],
      };
      setState((prev) => ({ ...prev, rooms: [room, ...prev.rooms] }));
      return room;
    },
    [state.rooms],
  );

  const finishRoom = useCallback((roomId: string) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((room) => (room.id === roomId ? { ...room, status: 'finished' } : room)),
    }));
  }, []);

  const approveEntry = useCallback((roomId: string, entryId: string) => {
    setState((prev) =>
      mapEntry(prev, roomId, entryId, (entry) => ({ ...entry, status: 'approved' })),
    );
  }, []);

  const rejectEntry = useCallback((roomId: string, entryId: string) => {
    setState((prev) =>
      mapEntry(prev, roomId, entryId, (entry) => ({ ...entry, status: 'rejected' })),
    );
  }, []);

  const joinRoom = useCallback(
    (code: string, name: string, ticketNumber: number) => {
      const room = state.rooms.find((item) => item.code === code && item.status === 'active');
      if (!room) return null;
      const entryId = uid('e');
      const entry = {
        id: entryId,
        name,
        ticketNumber,
        status: 'waiting' as const,
        photos: [],
        hasAudio: false,
        joinedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((item) =>
          item.id === room.id ? { ...item, participants: [...item.participants, entry] } : item,
        ),
        students: prev.students.some((s) => s.name === name)
          ? prev.students
          : [...prev.students, { id: uid('s'), name, groupId: room.groupId }],
      }));
      return { roomId: room.id, entryId };
    },
    [state.rooms],
  );

  const submitMaterials = useCallback(
    (roomId: string, entryId: string, photos: PhotoItem[], hasAudio: boolean) => {
      setState((prev) =>
        mapEntry(prev, roomId, entryId, (entry) => ({
          ...entry,
          photos,
          hasAudio,
          status: 'submitted',
          submittedAt: new Date().toISOString(),
          ai: entry.ai ?? generatedAi(entry.ticketNumber, entry.name),
        })),
      );
    },
    [],
  );

  const saveGrade = useCallback((roomId: string, entryId: string, grade: number, comment: string) => {
    setState((prev) =>
      mapEntry(prev, roomId, entryId, (entry) => ({
        ...entry,
        status: 'graded',
        grade,
        comment,
      })),
    );
  }, []);

  const addTicket = useCallback((input: { title: string; questions: string[]; points: string[] }) => {
    setState((prev) => {
      const number = prev.tickets.reduce((max, item) => Math.max(max, item.number), 0) + 1;
      const ticket: Ticket = { id: uid('t'), number, ...input };
      return { ...prev, tickets: [...prev.tickets, ticket] };
    });
  }, []);

  const addGroup = useCallback((input: { name: string; program: string; course: number }) => {
    setState((prev) => ({
      ...prev,
      groups: [...prev.groups, { id: uid('g'), ...input }],
    }));
  }, []);

  const addStudent = useCallback((input: { name: string; groupId: string }) => {
    setState((prev) => {
      const student: Student = { id: uid('s'), ...input };
      return { ...prev, students: [...prev.students, student] };
    });
  }, []);

  const resetDemo = useCallback(() => {
    setState(initialState);
    notify('Демо-данные восстановлены');
  }, [notify]);

  const activeRoom = useMemo(
    () => state.rooms.find((room) => room.status === 'active'),
    [state.rooms],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      toast,
      notify,
      dismissToast,
      activeRoom,
      createRoom,
      finishRoom,
      approveEntry,
      rejectEntry,
      joinRoom,
      submitMaterials,
      saveGrade,
      addTicket,
      addGroup,
      addStudent,
      resetDemo,
    }),
    [
      state,
      toast,
      notify,
      dismissToast,
      activeRoom,
      createRoom,
      finishRoom,
      approveEntry,
      rejectEntry,
      joinRoom,
      submitMaterials,
      saveGrade,
      addTicket,
      addGroup,
      addStudent,
      resetDemo,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
