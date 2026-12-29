import type { Id } from './typen'

export function neueId(): Id {
  return crypto.randomUUID()
}
