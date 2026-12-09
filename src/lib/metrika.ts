declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void
  }
}

/** ID счётчика, подставляется компонентом YandexMetrika после согласия. */
let counterId: number | null = null
export const setCounterId = (id: number | null) => {
  counterId = id
}

/** Достижение цели; ничего не делает, пока счётчик не загружен (нет согласия или ID). */
export function trackGoal(goal: string, params?: Record<string, unknown>) {
  if (counterId && typeof window !== 'undefined' && window.ym) window.ym(counterId, 'reachGoal', goal, params)
}
