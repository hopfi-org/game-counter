import { useState } from 'preact/hooks'
import { offenePartie } from '../domain'
import type { Zustand } from '../domain'
import { ladeZustand, speichereZustand } from '../speicher'
import { navigiere, useRoute } from './navigation'
import { Datensicherung } from './Datensicherung'
import { NeuePartie } from './NeuePartie'
import { PartieSeite } from './PartieSeite'
import { SpielBearbeiten, Spiele } from './Spiele'
import { Uebersicht } from './Uebersicht'

export interface SeitenProps {
  zustand: Zustand
  setZustand: (zustand: Zustand) => void
}

export function App() {
  const [zustand, setzeAnzeige] = useState(() => {
    const geladen = ladeZustand()
    // Frischer Start ohne Ziel in der URL: direkt in die offene Partie.
    const offen = offenePartie(geladen)
    if (offen && (location.hash === '' || location.hash === '#')) navigiere({ seite: 'partie', id: offen.id }, true)
    return geladen
  })
  const route = useRoute()

  // Sofort speichern, nicht erst im Effekt: ein Neuladen direkt nach einer
  // Eingabe darf nichts verlieren.
  const setZustand = (neu: Zustand) => {
    speichereZustand(neu)
    setzeAnzeige(neu)
  }

  const props = { zustand, setZustand }
  switch (route.seite) {
    case 'neuePartie':
      return <NeuePartie {...props} />
    case 'partie':
      return <PartieSeite {...props} partieId={route.id} />
    case 'spiele':
      return <Spiele {...props} />
    case 'spiel':
      // key: frisches Formular je Spiel
      return <SpielBearbeiten key={route.id ?? 'neu'} {...props} spielId={route.id} />
    case 'einstellungen':
      return <Datensicherung {...props} />
    default:
      return <Uebersicht {...props} />
  }
}
