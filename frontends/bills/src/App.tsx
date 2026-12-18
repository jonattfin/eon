import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'

const OPEN_BILLS = gql`
  query OpenBills {
    openBills {
      id
      amount
      status
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type OpenBillsData = {
  openBills: { id: string; amount: number; status: string }[]
}

function Bills() {
  const { data, loading, error } = useQuery<OpenBillsData>(OPEN_BILLS)
  const bills = data?.openBills ?? []

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Bills</Heading>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        <Stack gap={3}>
          {bills.map(bill => (
            <Box key={bill.id} p={4} bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="lg" boxShadow="sm">
              <Stack direction="row" justify="space-between" align="center">
                <Heading size="md">${bill.amount.toFixed(2)}</Heading>
                <Badge colorPalette={bill.status === 'PAID' ? 'green' : bill.status === 'OVERDUE' ? 'red' : 'yellow'}>{bill.status}</Badge>
              </Stack>
              <Text mt={2} color="gray.500" fontSize="xs">Bill ID: {bill.id}</Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Bills /></ApolloProvider>
}

export default App
