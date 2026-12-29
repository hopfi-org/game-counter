import { render } from 'preact'
import { registerSW } from 'virtual:pwa-register'
import { App } from './ui/App'
import './ui/styles.css'

// Neue Versionen gelten ab dem nächsten Start (siehe vite.config.ts): kein
// erzwungener Reload, damit eine laufende Partie nicht unterbrochen wird.
registerSW({ immediate: true, onNeedReload: () => {} })

render(<App />, document.getElementById('app')!)
