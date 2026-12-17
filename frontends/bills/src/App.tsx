import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [bills, setBills] = useState<{ id: string; amount: number; status: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ openBills { id amount status } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setBills(result.data.openBills)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Bills microfrontend</h1>
      {error && <p role="alert">Error: {error}</p>}
      {!bills.length && !error && <p>Loading mock bills...</p>}
      {bills.map(bill => <article key={bill.id}><h2>${bill.amount}</h2><p>{bill.status}</p></article>)}
    </main>
  )
}

export default App
