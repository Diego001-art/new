/**
 * Rate limit по IP в памяти процесса (Map с вытеснением старейших, как простой LRU).
 * ВАЖНО: счётчики живут в одном инстансе. При нескольких инстансах/serverless лимит
 * становится «N на инстанс»; для продакшена с масштабированием нужно общее хранилище (Redis, INCR + EXPIRE).
 */
export class RateLimiter {
  private hits = new Map<string, number[]>()
  constructor(
    private readonly max = 5,
    private readonly windowMs = 10 * 60_000,
    private readonly capacity = 5000,
  ) {}

  /** true, если запрос разрешён (и учтён). */
  take(key: string, now = Date.now()): boolean {
    const fresh = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs)
    if (fresh.length >= this.max) {
      this.hits.set(key, fresh)
      return false
    }
    fresh.push(now)
    this.hits.delete(key) // переносим в конец: порядок вставки = «давность использования»
    this.hits.set(key, fresh)
    if (this.hits.size > this.capacity) this.hits.delete(this.hits.keys().next().value as string)
    return true
  }
}

export const leadLimiter = new RateLimiter(5, 10 * 60_000)
