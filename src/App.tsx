import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-slate-50 text-slate-900">
      <h1 className="text-4xl font-bold tracking-tight">React + Vite + TypeScript</h1>
      <p className="text-slate-600">Tailwind CSS configurado.</p>
      <button
        onClick={() => setCount((c) => c + 1)}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition hover:bg-indigo-700"
      >
        contador: {count}
      </button>
    </div>
  )
}

export default App
