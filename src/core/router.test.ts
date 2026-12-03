import { describe, expect, it } from 'vitest'
import { parseRoute, roomPath } from './router'
import { rooms } from '../content/rooms'
import { ROOMS } from './progress'

describe('routes', () => {
  it('parses every room address', () => {
    expect(parseRoute('/')).toEqual({ name: 'map' })
    expect(parseRoute('/salle/1')).toEqual({ name: 'room', room: 'salle-1' })
    expect(parseRoute('/memoire/piece-vide/')).toEqual({ name: 'room', room: 'passe-2' })
    expect(parseRoute('/memoire/chambre-forte')).toEqual({ name: 'room', room: 'futur-3' })
    expect(parseRoute('/memoire/nulle-part')).toEqual({ name: 'not-found' })
    expect(parseRoute('/dev/salle/2')).toEqual({ name: 'dev-room', room: 'salle-2' })
    expect(parseRoute('/salle/4')).toEqual({ name: 'not-found' })
    expect(roomPath('futur-1')).toBe('/memoire/vie-connectee')
    expect(roomPath('salle-3')).toBe('/salle/3')
  })

  it('redirects the old addresses', () => {
    expect(parseRoute('/passe/2')).toEqual({ name: 'redirect', to: '/memoire/piece-vide' })
    expect(parseRoute('/futur/3')).toEqual({ name: 'redirect', to: '/memoire/chambre-forte' })
  })

  it('agrees with the rooms content', () => {
    for (const id of ROOMS) {
      expect(rooms[id].path).toBe(roomPath(id))
      expect(parseRoute(rooms[id].path)).toEqual({ name: 'room', room: id })
    }
  })
})
