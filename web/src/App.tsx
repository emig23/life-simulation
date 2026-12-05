import { engine_version } from './wasm/engine'

function App() {
  return (
    <main>
      <h1>life-simulation</h1>
      <p>Engine version {engine_version()}</p>
    </main>
  )
}

export default App