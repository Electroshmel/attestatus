import { useState } from 'react';
import {
  Check,
  Database,
  HardDrive,
  Info,
  RotateCcw,
  Server,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import { useApp } from '../../store/AppStore';

export function Settings() {
  const { state, resetDemo, notify } = useApp();
  const [name, setName] = useState(state.teacher.name);
  const [email, setEmail] = useState(state.teacher.email);

  const services = [
    { icon: Server, title: 'Сервер приложения', note: 'Backend API & Real-time', status: 'Не подключён', tone: 'gray' as const },
    { icon: Database, title: 'Основная БД', note: 'PostgreSQL по схеме контейнеров', status: 'Демо в localStorage', tone: 'amber' as const },
    { icon: Sparkles, title: 'Модуль ИИ-обработки', note: 'VLM/HTR, ASR, анализ по эталону', status: 'Заглушка', tone: 'amber' as const },
    { icon: HardDrive, title: 'Временное хранилище', note: 'Фото и аудио до выставки оценки', status: 'Не подключено', tone: 'gray' as const },
  ];

  const roadmap = [
    { title: 'Интерфейс преподавателя', note: 'Обзор, комнаты, билеты, группы, аналитика', status: 'Готово', tone: 'green' as const },
    { title: 'Мобильный сценарий студента', note: 'PIN, ФИО, билет, фото, аудио, отправка', status: 'Готово', tone: 'green' as const },
    { title: 'Backend API и БД', note: 'Аутентификация, комнаты, справочники, оценки', status: 'Не начато', tone: 'gray' as const },
    { title: 'Real-time статусы', note: 'WebSocket для очереди и загрузок', status: 'Не начато', tone: 'gray' as const },
    { title: 'ML: распознавание и сверка', note: 'OCR конспекта, ASR диалога, LLM-анализ', status: 'Не начато', tone: 'gray' as const },
    { title: 'Экспорт Excel', note: 'Ведомость по экзамену и группе', status: 'CSV в демо', tone: 'blue' as const },
    { title: 'Ручная корректировка текста', note: 'Зачёркнуто в ТЗ, статус не подтверждён', status: 'Решается', tone: 'amber' as const },
    { title: 'Расширенный вердикт', note: 'Зачёркнуто в ТЗ, статус не подтверждён', status: 'Решается', tone: 'amber' as const },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Настройки</h1>
          <p className="page-sub">Профиль, состояние интеграций и дорожная карта прототипа.</p>
        </div>
        <Badge tone="lime" plain>
          <Info size={13} /> Демо-режим
        </Badge>
      </div>

      <div className="settings-grid">
        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Профиль преподавателя</div>
                <div className="card-sub">Данные демонстрационные</div>
              </div>
              <span className="stat-icon">
                <UserRound size={18} />
              </span>
            </div>
            <div className="card-body stack">
              <div className="form-grid">
                <label className="field">
                  <span className="label">Имя и фамилия</span>
                  <input className="input" value={name} onChange={(event) => setName(event.target.value)} />
                </label>
                <label className="field">
                  <span className="label">E-mail</span>
                  <input className="input" value={email} onChange={(event) => setEmail(event.target.value)} />
                </label>
              </div>
              <div className="row">
                <Badge tone="blue" plain>
                  <ShieldCheck size={13} /> Роль: преподаватель
                </Badge>
                <Badge tone="gray" plain>
                  ID: T-1042
                </Badge>
              </div>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => notify('Профиль сохранён (демо)')}
                >
                  <Check size={16} />
                  Сохранить
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Интеграции</div>
                <div className="card-sub">Что уже подключено к интерфейсу</div>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 8, paddingBottom: 8 }}>
              <div className="list">
                {services.map((service) => (
                  <div className="list-item" key={service.title}>
                    <span className="stat-icon">
                      <service.icon size={17} />
                    </span>
                    <div className="grow">
                      <div className="semibold small">{service.title}</div>
                      <div className="tiny muted">{service.note}</div>
                    </div>
                    <Badge tone={service.tone}>{service.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Дорожная карта</div>
                <div className="card-sub">По структуре проекта на доске</div>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 8, paddingBottom: 8 }}>
              <div className="list">
                {roadmap.map((item) => (
                  <div className="list-item" key={item.title}>
                    <div className="grow">
                      <div className="semibold small">{item.title}</div>
                      <div className="tiny muted">{item.note}</div>
                    </div>
                    <Badge tone={item.tone}>{item.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <div className="row" style={{ marginBottom: 10 }}>
              <span className="stat-icon amber">
                <RotateCcw size={17} />
              </span>
              <div>
                <div className="semibold small">Демо-данные</div>
                <div className="tiny muted">сбрасываются в исходное состояние</div>
              </div>
            </div>
            <p className="small muted" style={{ marginBottom: 14 }}>
              Все изменения комнат, очередей и оценок хранятся в localStorage браузера. Сброс вернёт
              исходный набор из макета.
            </p>
            <button
              type="button"
              className="btn btn-danger btn-block"
              onClick={() => {
                resetDemo();
              }}
            >
              <RotateCcw size={16} />
              Сбросить демо-данные
            </button>
          </div>

          <div className="note warn">
            <Info size={17} style={{ flex: 'none', marginTop: 1 }} />
            Это фронтенд-прототип: авторизация, загрузка файлов, запись аудио и оценка имитируются.
            Реальные персональные данные не используются.
          </div>
        </div>
      </div>
    </>
  );
}

