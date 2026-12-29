import { describe, expect, it } from 'vitest'
import { APP_NAME } from './app'

describe('Domänenkern', () => {
  it('kennt den App-Namen', () => {
    expect(APP_NAME).toBe('Game Counter')
  })
})
