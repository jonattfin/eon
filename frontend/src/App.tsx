import './App.css'
import UsersApp from '../../frontends/users/src/App'
import MessagesApp from '../../frontends/messages/src/App'
import ContractsApp from '../../frontends/contracts/src/App'
import ConsumptionApp from '../../frontends/consumption/src/App'
import BillsApp from '../../frontends/bills/src/App'

const microfrontends = [
  { name: 'Users', Component: UsersApp },
  { name: 'Messages', Component: MessagesApp },
  { name: 'Contracts', Component: ContractsApp },
  { name: 'Consumption', Component: ConsumptionApp },
  { name: 'Bills', Component: BillsApp },
]

function App() {
  return (
    <main className="app-container">
      <header className="app-header">
        <h1 className="app-title">Eon AppHost</h1>
        <p className="app-subtitle">Microfrontend workspace</p>
      </header>

      <section className="main-content" aria-label="Microfrontends">
        <div className="weather-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))' }}>
          {microfrontends.map(({ name, Component }) => (
            <article key={name} className="weather-card" style={{ minHeight: 260 }}>
              <Component />
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default App
