import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [readings, setReadings] = useState<{ periodId: string; kilowattHours: number; period: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ latestConsumption { periodId kilowattHours period } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setReadings(result.data.latestConsumption)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Consumption microfrontend</h1>
      {error && <p role="alert">Error: {error}</p>}
      {!readings.length && !error && <p>Loading mock consumption...</p>}
      {readings.map(reading => <article key={reading.periodId}><h2>{reading.kilowattHours} kWh</h2><p>{reading.period}</p></article>)}
    </main>
  )
}

export default App
