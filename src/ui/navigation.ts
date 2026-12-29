import { useEffect, useState } from 'preact/hooks'

// Hash-Routing: funktioniert unter dem GitHub-Pages-Unterpfad und offline ohne
// Server-Rewrites; ein Neuladen bleibt auf derselben Seite.
export type Route =
  | { seite: 'uebersicht' }
  | { seite: 'neuePartie' }
  | { seite: 'partie'; id: string }
  | { seite: 'spiele' }
  | { seite: 'spiel'; id?: string }
  | { seite: 'einstellungen' }

export function routeAus(hash: string): Route {
  const teile = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  switch (teile[0]) {
    case 'neu':
      return { seite: 'neuePartie' }
    case 'partie':
      return teile[1] ? { seite: 'partie', id: teile[1] } : { seite: 'uebersicht' }
    case 'spiele':
      if (teile[1] === 'neu') return { seite: 'spiel' }
      return teile[1] ? { seite: 'spiel', id: teile[1] } : { seite: 'spiele' }
    case 'einstellungen':
      return { seite: 'einstellungen' }
    default:
      return { seite: 'uebersicht' }
  }
}

export function pfad(route: Route): string {
  switch (route.seite) {
    case 'uebersicht':
      return '#/'
    case 'neuePartie':
      return '#/neu'
    case 'partie':
      return `#/partie/${encodeURIComponent(route.id)}`
    case 'spiele':
      return '#/spiele'
    case 'spiel':
      return route.id ? `#/spiele/${encodeURIComponent(route.id)}` : '#/spiele/neu'
    case 'einstellungen':
      return '#/einstellungen'
  }
}

export function navigiere(route: Route, ersetzen = false): void {
  if (ersetzen) location.replace(pfad(route))
  else location.hash = pfad(route)
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => routeAus(location.hash))
  useEffect(() => {
    const aktualisiere = () => setRoute(routeAus(location.hash))
    window.addEventListener('hashchange', aktualisiere)
    return () => window.removeEventListener('hashchange', aktualisiere)
  }, [])
  return route
}
