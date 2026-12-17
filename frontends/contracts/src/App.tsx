import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [contracts, setContracts] = useState<{ id: string; name: string; status: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ contracts { id name status } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setContracts(result.data.contracts)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Contracts microfrontend</h1>
      {error && <p role="alert">Error: {error}</p>}
      {!contracts.length && !error && <p>Loading mock contracts...</p>}
      {contracts.map(contract => <article key={contract.id}><h2>{contract.name}</h2><p>{contract.status}</p></article>)}
    </main>
  )
}

export default App
