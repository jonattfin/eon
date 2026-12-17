import { useEffect, useState } from 'react'
import { Chart, useChart } from '@chakra-ui/charts'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './App.css'

type User = { id: string; name: string; email: string; status: string }
type Message = { id: string; userId: string; subject: string; sentAt: string; read: boolean }
type Contract = { id: string; userId: string; name: string; status: string }
type Reading = { periodId: string; userId: string; kilowattHours: number; period: string }
type Bill = { id: string; userId: string; amount: number; status: string; dueDate: string }

const query = `{
  users { id name email status }
  messages { id userId subject sentAt read }
  contracts { id userId name status }
  latestConsumption { periodId userId kilowattHours period }
  openBills { id userId amount status dueDate }
}`

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [readings, setReadings] = useState<Reading[]>([])
  const [bills, setBills] = useState<Bill[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'messages' | 'contracts'>('messages')
  const [selectedContractId, setSelectedContractId] = useState<string | null>(null)
  const [contractTab, setContractTab] = useState<'consumption' | 'bills'>('consumption')
  const [userPage, setUserPage] = useState(1)
  const [userSearch, setUserSearch] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setUsers(result.data.users)
        setMessages(result.data.messages)
        setContracts(result.data.contracts)
        setReadings(result.data.latestConsumption)
        setBills(result.data.openBills)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  const selected = users.find(user => user.id === selectedId)
  const userMessages = messages.filter(item => item.userId === selectedId)
  const userContracts = contracts.filter(item => item.userId === selectedId)
  const userReadings = readings.filter(item => item.userId === selectedId)
  const userBills = bills.filter(item => item.userId === selectedId)
  const chartData = userReadings
    .sort((a, b) => a.period.localeCompare(b.period))
    .slice(-12)
    .map(reading => ({
      month: new Date(`${reading.period}-01T00:00:00`).toLocaleDateString(undefined, { month: 'short' }),
      kwh: reading.kilowattHours,
    }))
  const chart = useChart({ data: chartData, series: [{ name: 'kwh', color: 'green.solid' }] })
  const billChartData = userBills
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(-12)
    .map(bill => ({
      month: new Date(`${bill.dueDate.slice(0, 7)}-01T00:00:00`).toLocaleDateString(undefined, { month: 'short' }),
      amount: bill.amount,
      status: bill.status,
    }))
  const billChart = useChart({ data: billChartData, series: [{ name: 'amount', color: 'green.solid' }] })
  const usersPerPage = 10
  const normalizedSearch = userSearch.trim().toLowerCase()
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(normalizedSearch) ||
    user.email.toLowerCase().includes(normalizedSearch) ||
    user.id.toLowerCase().includes(normalizedSearch)
  )
  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage))
  const visibleUsers = filteredUsers.slice((userPage - 1) * usersPerPage, userPage * usersPerPage)

  return (
    <main className="app-container">
      <header className="app-header">
        <button className="brand" type="button" onClick={() => { setSelectedId(null); setUserPage(1); setUserSearch(''); setActiveTab('messages'); setSelectedContractId(null); setContractTab('consumption') }} aria-label="Go to users">
          <span className="brand-mark" aria-hidden="true">e</span>
          <span>
            <span className="brand-name">EON</span>
            <span className="brand-context">Service workspace</span>
          </span>
        </button>
        <div className="header-status"><span className="status-dot" />All systems operational</div>
      </header>

      <section className="workspace">
        {selected ? (
          <div className="detail-layout">
            <button className="back-button" type="button" onClick={() => setSelectedId(null)}>← All users</button>

            <section className="profile-header">
              <div className="avatar profile-avatar">{selected.name.split(' ').map(part => part[0]).join('')}</div>
              <div className="profile-summary">
                <p className="eyebrow">Customer profile</p>
                <h1>{selected.name}</h1>
                <p className="profile-email">{selected.email}</p>
              </div>
              <div className="profile-meta">
                <span className={`status-badge ${selected.status.toLowerCase()}`}>{selected.status}</span>
                <small>{selected.id}</small>
              </div>
            </section>

            {error && <p className="error-state" role="alert">{error}</p>}

            <nav className="detail-tabs" aria-label="Customer data">
              {([
                ['messages', 'Messages', userMessages.length],
                ['contracts', 'Contracts', userContracts.length],
              ] as const).map(([tab, label, count]) => (
                <button
                  key={tab}
                  type="button"
                  className={activeTab === tab ? 'active' : ''}
                  aria-selected={activeTab === tab}
                  onClick={() => { setActiveTab(tab); if (tab === 'contracts') setSelectedContractId(null) }}
                >
                  {label}<span>{count}</span>
                </button>
              ))}
            </nav>

            <div className="tab-panel" role="tabpanel">
              {activeTab === 'messages' && (
                <article className="detail-card">
                  <div className="card-heading"><h3>Messages</h3><span>{userMessages.filter(item => !item.read).length} unread</span></div>
                  {userMessages.map(message => (
                    <div className="line-item" key={message.id}>
                      <span className={`read-dot ${message.read ? 'read' : ''}`} />
                      <div><p>{message.subject}</p><small>{new Date(message.sentAt).toLocaleDateString()}</small></div>
                    </div>
                  ))}
                  {!userMessages.length && <p className="empty-state">No messages</p>}
                </article>
              )}

              {activeTab === 'contracts' && (
                <div>
                  {!selectedContractId ? (
                    <article className="detail-card">
                      <div className="card-heading"><h3>Contracts</h3><span>{userContracts.length} total</span></div>
                      {userContracts.map(contract => (
                        <button className="contract-row" type="button" key={contract.id} onClick={() => { setSelectedContractId(contract.id); setContractTab('consumption') }}>
                          <span><strong>{contract.name}</strong><small>{contract.id}</small></span>
                          <span className={`mini-status ${contract.status.toLowerCase()}`}>{contract.status}</span>
                          <span className="chevron" aria-hidden="true">›</span>
                        </button>
                      ))}
                      {!userContracts.length && <p className="empty-state">No contracts</p>}
                    </article>
                  ) : (
                    <>
                      <button className="back-button contract-back" type="button" onClick={() => setSelectedContractId(null)}>← All contracts</button>
                      {userContracts.filter(contract => contract.id === selectedContractId).map(contract => (
                        <div className="contract-detail-heading" key={contract.id}>
                          <div><p className="eyebrow">Contract</p><h3>{contract.name}</h3><small>{contract.id}</small></div>
                          <span className={`mini-status ${contract.status.toLowerCase()}`}>{contract.status}</span>
                        </div>
                      ))}
                      <nav className="contract-tabs" aria-label="Contract data">
                        {([
                          ['consumption', 'Consumption', userReadings.length],
                          ['bills', 'Bills', userBills.length],
                        ] as const).map(([tab, label, count]) => (
                          <button key={tab} type="button" className={contractTab === tab ? 'active' : ''} aria-selected={contractTab === tab} onClick={() => setContractTab(tab)}>
                            {label}<span>{count}</span>
                          </button>
                        ))}
                      </nav>

                      {contractTab === 'consumption' && (
                        <article className="detail-card">
                      <div className="card-heading"><h3>Consumption</h3><span>Last 12 months</span></div>
                      {chartData.length ? (
                    <>
                      <div className="consumption-summary">
                        <p>{chartData[chartData.length - 1].kwh.toLocaleString()} <small>kWh latest</small></p>
                        <span>{chartData.length} months</span>
                      </div>
                      <Chart.Root chart={chart} height="260px" width="100%">
                        <ResponsiveContainer>
                          <BarChart data={chart.data}>
                            <CartesianGrid stroke="var(--line)" strokeDasharray="4 4" vertical={false} />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#68736d', fontSize: 11 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#68736d', fontSize: 11 }} width={46} />
                            <Tooltip content={<Chart.Tooltip />} />
                            <Bar dataKey="kwh" fill={chart.color('green.solid')} radius={[6, 6, 0, 0]} maxBarSize={36} />
                          </BarChart>
                        </ResponsiveContainer>
                      </Chart.Root>
                      <div className="consumption-history">
                        {chartData.map(reading => (
                          <div className="history-row" key={reading.month}>
                            <span>{reading.month}</span>
                            <strong>{reading.kwh.toLocaleString()} kWh</strong>
                          </div>
                        ))}
                      </div>
                    </>
                      ) : <p className="empty-state">No readings</p>}
                    </article>
                  )}

                  {contractTab === 'bills' && (
                    <article className="detail-card">
                      <div className="card-heading"><h3>Bills</h3><span>Last 12 months</span></div>
                      {billChartData.length ? (
                    <>
                      <div className="consumption-summary">
                        <p>${billChartData[billChartData.length - 1].amount.toFixed(2)} <small>latest bill</small></p>
                        <span>{billChartData.length} months</span>
                      </div>
                      <Chart.Root chart={billChart} height="260px" width="100%">
                        <ResponsiveContainer>
                          <BarChart data={billChart.data}>
                            <CartesianGrid stroke="var(--line)" strokeDasharray="4 4" vertical={false} />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#68736d', fontSize: 11 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#68736d', fontSize: 11 }} width={46} />
                            <Tooltip content={<Chart.Tooltip />} />
                            <Bar dataKey="amount" fill={billChart.color('green.solid')} radius={[6, 6, 0, 0]} maxBarSize={36} />
                          </BarChart>
                        </ResponsiveContainer>
                      </Chart.Root>
                      <div className="consumption-history">
                        {billChartData.map(bill => (
                          <div className="history-row" key={bill.month}>
                            <span>{bill.month}</span>
                            <strong>${bill.amount.toFixed(2)}</strong>
                            <small className={`mini-status ${bill.status.toLowerCase()}`}>{bill.status}</small>
                          </div>
                        ))}
                      </div>
                    </>
                      ) : <p className="empty-state">No bills</p>}
                        </article>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="workspace-heading">
              <div><p className="eyebrow">Directory</p><h1>Users</h1></div>
              <span className="count-pill">{filteredUsers.length} users</span>
            </div>
            <div className="user-search">
              <label htmlFor="user-search">Search users</label>
              <input
                id="user-search"
                type="search"
                value={userSearch}
                onChange={event => { setUserSearch(event.target.value); setUserPage(1) }}
                placeholder="Search by name, email, or ID"
              />
            </div>
            {filteredUsers.length > usersPerPage && (
              <nav className="pagination pagination-top" aria-label="Users pagination">
                <button type="button" onClick={() => setUserPage(page => Math.max(1, page - 1))} disabled={userPage === 1}>← Previous</button>
                <span>Page {userPage} of {totalUserPages}</span>
                <button type="button" onClick={() => setUserPage(page => Math.min(totalUserPages, page + 1))} disabled={userPage === totalUserPages}>Next →</button>
              </nav>
            )}
            {error && <p className="error-state" role="alert">{error}</p>}
            <div className="user-grid">
              {!users.length && !error && <p className="loading-state">Loading users…</p>}
              {users.length > 0 && filteredUsers.length === 0 && <p className="empty-state">No users match your search.</p>}
              {visibleUsers.map(user => (
                <button className="user-card" type="button" key={user.id} onClick={() => { setActiveTab('messages'); setSelectedContractId(null); setContractTab('consumption'); setSelectedId(user.id) }}>
                  <span className="avatar">{user.name.split(' ').map(part => part[0]).join('')}</span>
                  <span className="user-info"><strong>{user.name}</strong><small>{user.email}</small></span>
                  <span className={`status-badge ${user.status.toLowerCase()}`}>{user.status}</span>
                  <span className="chevron" aria-hidden="true">›</span>
                </button>
              ))}
            </div>
            {filteredUsers.length > usersPerPage && (
              <nav className="pagination" aria-label="Users pagination">
                <button type="button" onClick={() => setUserPage(page => Math.max(1, page - 1))} disabled={userPage === 1}>← Previous</button>
                <span>Page {userPage} of {totalUserPages}</span>
                <button type="button" onClick={() => setUserPage(page => Math.min(totalUserPages, page + 1))} disabled={userPage === totalUserPages}>Next →</button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  )
}

export default App
