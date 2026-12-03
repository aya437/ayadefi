import { describe, expect, it } from 'vitest'
import { parseRoute, roomPath } from './router'

describe('routes', () => {
  it('parses every room address', () => {
    expect(parseRoute('/')).toEqual({ name: 'map' })
    expect(parseRoute('/salle/1')).toEqual({ name: 'room', room: 'salle-1' })
    expect(parseRoute('/passe/2/')).toEqual({ name: 'room', room: 'passe-2' })
    expect(parseRoute('/futur/3')).toEqual({ name: 'room', room: 'futur-3' })
    expect(parseRoute('/dev/salle/2')).toEqual({ name: 'dev-room', room: 'salle-2' })
    expect(parseRoute('/salle/4')).toEqual({ name: 'not-found' })
    expect(roomPath('futur-1')).toBe('/futur/1')
  })
})
