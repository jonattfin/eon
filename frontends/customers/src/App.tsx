import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, Button, ChakraProvider, Grid, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import { Suspense, lazy, useState } from 'react'

const ContractsApp = lazy(() => import('contracts/ContractsApp'))
const MessagesApp = lazy(() => import('messages/MessagesApp'))

const CUSTOMERS = gql`
  query Customers {
    customers {
      id
      name
      email
      status
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type CustomersData = {
  customers: { id: string; name: string; email: string; status: string }[]
}

function Customers() {
  const { data, loading, error } = useQuery<CustomersData>(CUSTOMERS)
  const customers = data?.customers ?? []
  const [requestedCustomerId, setRequestedCustomerId] = useState<string>()
  const [customerView, setCustomerView] = useState<'contracts' | 'messages'>('contracts')
  const selectedCustomer = customers.find(customer => customer.id === requestedCustomerId) ?? customers[0]

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="1280px" mx="auto" py={8} px={4}>
        <Stack gap={1} mb={6}>
          <Heading size="xl">Customers</Heading>
          <Text color="fg.muted">Select a customer to manage their contracts, messages, billing, and consumption.</Text>
        </Stack>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        {!loading && (
          <Grid templateColumns={{ base: '1fr', lg: '320px minmax(0, 1fr)' }} gap={6} alignItems="start">
            <Stack gap={3} maxH={{ lg: '720px' }} overflowY="auto">
              {customers.map(customer => {
                const selected = customer.id === selectedCustomer?.id
                return (
                  <Button
                    key={customer.id}
                    variant={selected ? 'solid' : 'outline'}
                    colorPalette={selected ? 'green' : 'gray'}
                    h="auto"
                    p={4}
                    textAlign="left"
                    justifyContent="stretch"
                    onClick={() => setRequestedCustomerId(customer.id)}
                  >
                    <Stack direction="row" justify="space-between" align="start" width="full">
                      <Box minW={0}>
                        <Text fontWeight="bold" color={selected ? 'white' : 'fg'}>{customer.name}</Text>
                        <Text color={selected ? 'whiteAlpha.800' : 'fg.muted'} fontSize="sm" truncate>{customer.email}</Text>
                      </Box>
                      <Badge colorPalette={customer.status === 'ACTIVE' ? 'green' : 'gray'}>{customer.status}</Badge>
                    </Stack>
                  </Button>
                )
              })}
            </Stack>

            {selectedCustomer ? (
              <Box minW={0}>
                <Stack direction={{ base: 'column', sm: 'row' }} justify="space-between" mb={4}>
                  <Box>
                    <Text color="fg.muted" fontSize="sm">Selected customer</Text>
                    <Heading size="md">{selectedCustomer.name}</Heading>
                  </Box>
                  <Text color="fg.muted" fontSize="sm">{selectedCustomer.id}</Text>
                </Stack>
                <Stack direction="row" gap={2} mb={4}>
                  <Button
                    size="sm"
                    variant={customerView === 'contracts' ? 'solid' : 'ghost'}
                    colorPalette="green"
                    onClick={() => setCustomerView('contracts')}
                  >
                    Contracts
                  </Button>
                  <Button
                    size="sm"
                    variant={customerView === 'messages' ? 'solid' : 'ghost'}
                    colorPalette="green"
                    onClick={() => setCustomerView('messages')}
                  >
                    Messages
                  </Button>
                </Stack>
                <Suspense fallback={<Spinner size="sm" />}>
                  {customerView === 'contracts'
                    ? <ContractsApp customerId={selectedCustomer.id} />
                    : <MessagesApp customerId={selectedCustomer.id} />}
                </Suspense>
              </Box>
            ) : (
              <Text color="fg.muted">No customers found.</Text>
            )}
          </Grid>
        )}
      </Box>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Customers /></ApolloProvider>
}

export default App
