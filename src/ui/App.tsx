import { APP_NAME } from '../domain/app'

export function App() {
  return (
    <main class="startseite">
      <h1>{APP_NAME}</h1>
      <p>Punktestände bei Karten- und Würfelspielen erfassen.</p>
    </main>
  )
}
