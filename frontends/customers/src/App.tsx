import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { Suspense, lazy, useDeferredValue, useEffect, useState } from 'react'
import './App.css'

const ContractsApp = lazy(() => import('contracts/ContractsApp'))
const MessagesApp = lazy(() => import('messages/MessagesApp'))

const CUSTOMER_PAGE = gql`
  query CustomerPage($search: String, $page: Int!, $pageSize: Int!) {
    customerPage(search: $search, page: $page, pageSize: $pageSize) {
      items {
        id
        name
        email
        status
        address
        phone
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`

const CUSTOMER = gql`
  query Customer($id: String!) {
    customer(id: $id) {
      id
      name
      email
      status
      address
      phone
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type Customer = { id: string; name: string; email: string; status: string; address: string; phone: string }
type CustomerPageData = {
  customerPage: {
    items: Customer[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
  }
}
type CustomerData = { customer: Customer | null }

function readCustomerId() {
  const [, customerId] = window.location.hash.slice(1).split('/')
  return customerId ? decodeURIComponent(customerId) : undefined
}

function Initials({ name }: { name: string }) {
  const value = name.split(/\s+/).slice(0, 2).map(part => part[0]).join('')
  return <span className="customer-avatar" aria-hidden="true">{value}</span>
}

function Status({ value }: { value: string }) {
  return <span className={`customer-status ${value.toLowerCase()}`}>{value.toLowerCase()}</span>
}

function CustomerDirectory() {
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search.trim())
  const [page, setPage] = useState(1)
  const { data, loading, error, previousData } = useQuery<CustomerPageData>(CUSTOMER_PAGE, {
    variables: { search: deferredSearch || null, page, pageSize: 10 },
  })
  const result = data?.customerPage ?? previousData?.customerPage
  const customers = result?.items ?? []

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="customer-directory">
      <div className="customers-title-row">
        <div>
          <span className="eyebrow">Customer management</span>
          <h1>Customers</h1>
          <p>Find a customer and open their account details, messages, bills, and consumption.</p>
        </div>
        <span className="customer-count">{result?.totalCount ?? 0} total</span>
      </div>

      <div className="customer-toolbar">
        <label className="customer-search">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <span className="sr-only">Search customers</span>
          <input
            type="search"
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by name, email, status, or customer ID"
          />
        </label>
        {search && (
          <button
            className="text-button"
            type="button"
            onClick={() => {
              setSearch('')
              setPage(1)
            }}
          >
            Clear
          </button>
        )}
      </div>

      {error && <div className="customer-alert" role="alert">Customers could not be loaded: {error.message}</div>}

      <div className="customer-table" aria-busy={loading}>
        <div className="customer-table-head" aria-hidden="true">
          <span>Customer</span>
          <span>Email</span>
          <span>Status</span>
          <span />
        </div>

        {loading && customers.length === 0 ? (
          <div className="customer-empty"><span className="loading-dot" />Loading customers…</div>
        ) : customers.length === 0 ? (
          <div className="customer-empty">
            <strong>No customers found</strong>
            <span>Try a different name, email, status, or customer ID.</span>
          </div>
        ) : (
          customers.map(customer => (
            <a className="customer-row" href={`#customers/${encodeURIComponent(customer.id)}`} key={customer.id}>
              <span className="customer-name-cell">
                <Initials name={customer.name} />
                <span><strong>{customer.name}</strong><small>{customer.id}</small></span>
              </span>
              <span className="customer-email">{customer.email}</span>
              <Status value={customer.status} />
              <span className="row-arrow" aria-hidden="true">→</span>
            </a>
          ))
        )}
      </div>

      <div className="pagination">
        <p>
          {result && result.totalCount > 0
            ? `Showing ${(result.page - 1) * result.pageSize + 1}–${Math.min(result.page * result.pageSize, result.totalCount)} of ${result.totalCount}`
            : 'Showing 0 customers'}
        </p>
        <div className="pagination-actions">
          <button type="button" onClick={() => goToPage(page - 1)} disabled={!result || result.page <= 1}>Previous</button>
          <span>Page {result?.page ?? 1} of {result?.totalPages ?? 1}</span>
          <button type="button" onClick={() => goToPage(page + 1)} disabled={!result || result.page >= result.totalPages}>Next</button>
        </div>
      </div>
    </section>
  )
}

function CustomerDetail({ customerId }: { customerId: string }) {
  const { data, loading, error } = useQuery<CustomerData>(CUSTOMER, {
    variables: { id: customerId },
  })
  const customer = data?.customer

  if (loading) return <div className="customer-page-state"><span className="loading-dot" />Loading customer…</div>
  if (error) return <div className="customer-alert" role="alert">Customer could not be loaded: {error.message}</div>
  if (!customer) {
    return (
      <div className="customer-page-state">
        <strong>Customer not found</strong>
        <a href="#customers">Back to customers</a>
      </div>
    )
  }

  return (
    <section className="customer-detail">
      <a className="back-link" href="#customers"><span aria-hidden="true">←</span> Back to all customers</a>
      <div className="customer-hero">
        <Initials name={customer.name} />
        <div>
          <span className="eyebrow">Customer profile</span>
          <h1>{customer.name}</h1>
          <p>{customer.email}</p>
        </div>
        <div className="customer-hero-meta">
          <Status value={customer.status} />
          <span>{customer.id}</span>
          <span>{customer.phone}</span>
          <span>{customer.address}</span>
        </div>
      </div>

      <div className="account-grid">
        <aside className="account-secondary">
          <Suspense fallback={<div className="module-loading">Loading messages…</div>}>
            <MessagesApp customerId={customer.id} />
          </Suspense>
        </aside>
        <div className="account-primary">
          <Suspense fallback={<div className="module-loading">Loading contracts, bills, and consumption…</div>}>
            <ContractsApp customerId={customer.id} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

function Customers() {
  const [customerId, setCustomerId] = useState(readCustomerId)

  useEffect(() => {
    const handleHashChange = () => setCustomerId(readCustomerId())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return (
    <ChakraProvider value={defaultSystem}>
      <main className="customers-app">
        {customerId ? <CustomerDetail customerId={customerId} /> : <CustomerDirectory />}
      </main>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Customers /></ApolloProvider>
}

export default App
