import { createRoot } from 'react-dom/client'
import { createGame } from './core'
import { Client } from './client'
const root = createRoot(document.getElementById('root')!)
async function mount() {
  if (
    import.meta.env.DEV &&
    new URLSearchParams(location.search).has('preview')
  ) {
    const { scenes, previewFactory } = await import('./common/preview')
    const name =
      scenes.find(
        (x) => x === new URLSearchParams(location.search).get('preview'),
      ) ?? 'ready'
    root.render(<Client createGame={previewFactory(name)} mode="preview" />)
    return
  }
  root.render(<Client createGame={createGame} mode="live" />)
}
void mount()
