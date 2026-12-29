import { describe, expect, it } from 'vitest'
import { setzeAnsicht } from './index'
import { testPartie } from './testhilfe'

describe('Ansicht', () => {
  it('beginnt mit der Liste und merkt sich die gewählte Ansicht', () => {
    const partie = testPartie()
    expect(partie.ansicht).toBe('liste')
    expect(setzeAnsicht(partie, 'summe').ansicht).toBe('summe')
  })
})
