import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'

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

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Customers</Heading>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        <Stack gap={3}>
          {customers.map(customer => (
            <Box key={customer.id} p={4} bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="lg" boxShadow="sm">
              <Stack direction="row" justify="space-between" align="start">
                <Box>
                  <Heading size="sm">{customer.name}</Heading>
                  <Text color="gray.600" fontSize="sm">{customer.email}</Text>
                </Box>
                <Badge colorPalette={customer.status === 'ACTIVE' ? 'green' : 'gray'}>{customer.status}</Badge>
              </Stack>
              <Text mt={2} color="gray.500" fontSize="xs">ID: {customer.id}</Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Customers /></ApolloProvider>
}

export default App
