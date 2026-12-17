import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [data, setData] = useState<{ id: string; name: string; email: string }>()
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ currentUser { id name email } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setData(result.data.currentUser)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Users microfrontend</h1>
      {error && <p role="alert">Error: {error}</p>}
      {!data && !error && <p>Loading mock user...</p>}
      {data && <article><h2>{data.name}</h2><p>{data.email}</p><small>ID: {data.id}</small></article>}
    </main>
  )
}

export default App
