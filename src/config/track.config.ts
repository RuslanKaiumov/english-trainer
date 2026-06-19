// =============================================================================
// ЕДИНЫЙ ИСТОЧНИК ПРАВДЫ для специальности приложения.
// Чтобы переиспользовать тренажёр под другую профессию — меняется ТОЛЬКО этот
// файл + seed-контент + иконки. Код движка и компонентов сюда не лезет литералами.
// Файл намеренно содержит лишь erasable-TS (интерфейсы + plain-объект + чистые
// функции), чтобы его мог импортировать и Vite/браузер, и Node (генератор, Шаг 7).
// =============================================================================

export interface DomainConfig {
  id: string // совпадает с полем domain в карточках
  label: string // человекочитаемое название (для UI)
  color: string // hex-цвет для меток/чипов в UI
}

export interface TrackConfig {
  // --- идентификация приложения (идёт в manifest и шапку) ---
  appName: string
  appShortName: string
  appDescription: string
  specialtyLabel: string // короткий подзаголовок в шапке

  // --- контент ---
  seedFile: string // имя стартового файла в src/data/

  // все домены специальности (темы спринтов + сервисные роли)
  domains: DomainConfig[]

  // доменные роли для раскладки контента и фразы дня
  roles: {
    work: string // домен «рабочего» английского (25% состава)
    general: string // домен общей лексики (25% состава)
    phrase: string // домен, из которого берётся «фраза дня»
  }

  // порядок и темы спринтов: индекс массива (0-based) → спринт (1-based).
  // За пределами длины массива темы циклически повторяются.
  sprintThemes: string[]

  // раскладка состава спринта: тема / work / general (в долях, сумма = 1)
  composition: { theme: number; work: number; general: number }

  // дневные лимиты притока новых карточек
  daily: { newActive: number; newPassive: number }

  // параметры цикла спринта
  sprint: {
    lengthDays: number // длина спринта в активных днях
    passThreshold: number // порог accuracy для прохождения Grand Review (0..1)
    crossSprintSampleRatio: number // доля карточек прошлых спринтов в Grand Review
  }
}

// -----------------------------------------------------------------------------
// КОНФИГ ТЕКУЩЕЙ СПЕЦИАЛЬНОСТИ: Data / Marketing / ML
// -----------------------------------------------------------------------------
export const trackConfig: TrackConfig = {
  appName: 'English Trainer — Data/ML',
  appShortName: 'EN Trainer',
  appDescription:
    'Offline-first trainer for professional English in Data/Marketing/ML roles. FSRS-based spaced repetition.',
  specialtyLabel: 'Data / ML',

  seedFile: 'seed_sprint1.json',

  domains: [
    { id: 'stats', label: 'Statistics', color: '#2dd4bf' },
    { id: 'sql', label: 'SQL', color: '#38bdf8' },
    { id: 'python', label: 'Python', color: '#fbbf24' },
    { id: 'machine-learning', label: 'Machine Learning', color: '#a78bfa' },
    { id: 'data-engineering', label: 'Data Engineering', color: '#fb923c' },
    { id: 'marketing-analytics', label: 'Marketing Analytics', color: '#f472b6' },
    { id: 'experimentation', label: 'Experimentation', color: '#34d399' },
    { id: 'visualization', label: 'Visualization', color: '#22d3ee' },
    { id: 'work-english', label: 'Work English', color: '#94a3b8' },
    { id: 'general', label: 'General', color: '#9ca3af' },
  ],

  roles: {
    work: 'work-english',
    general: 'general',
    phrase: 'work-english',
  },

  sprintThemes: [
    'stats',
    'sql',
    'python',
    'machine-learning',
    'data-engineering',
    'marketing-analytics',
    'experimentation',
    'visualization',
  ],

  composition: { theme: 0.5, work: 0.25, general: 0.25 },

  daily: { newActive: 5, newPassive: 13 },

  sprint: {
    lengthDays: 50,
    passThreshold: 0.8,
    crossSprintSampleRatio: 0.25,
  },
}

// Тема спринта по его номеру (1-based) с циклическим повтором.
export function themeForSprint(index: number): string {
  const themes = trackConfig.sprintThemes
  return themes[(index - 1) % themes.length]
}

// Поиск домена по id (для меток/цветов в UI).
export function getDomain(id: string): DomainConfig | undefined {
  return trackConfig.domains.find((d) => d.id === id)
}

// Sanity-проверка конфига: сумма раскладки ≈ 1, роли и темы существуют среди
// доменов. Возвращает список проблем (пустой = всё корректно). Вызывается из
// derive-слоя в DEV-режиме, чтобы ошибка форка всплыла сразу.
export function validateTrackConfig(cfg: TrackConfig = trackConfig): string[] {
  const errors: string[] = []
  const ids = new Set(cfg.domains.map((d) => d.id))

  const sum = cfg.composition.theme + cfg.composition.work + cfg.composition.general
  if (Math.abs(sum - 1) > 0.001) {
    errors.push(`composition must sum to 1, got ${sum}`)
  }
  for (const role of Object.values(cfg.roles)) {
    if (!ids.has(role)) errors.push(`role domain "${role}" is not in domains[]`)
  }
  for (const theme of cfg.sprintThemes) {
    if (!ids.has(theme)) errors.push(`sprint theme "${theme}" is not in domains[]`)
  }
  if (cfg.sprintThemes.length === 0) errors.push('sprintThemes must not be empty')
  return errors
}
