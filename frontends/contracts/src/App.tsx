import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'

const CONTRACTS = gql`
  query Contracts {
    contracts {
      id
      name
      status
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type ContractsData = {
  contracts: { id: string; name: string; status: string }[]
}

function Contracts() {
  const { data, loading, error } = useQuery<ContractsData>(CONTRACTS)
  const contracts = data?.contracts ?? []

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Contracts</Heading>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        <Stack gap={3}>
          {contracts.map(contract => (
            <Box key={contract.id} p={4} bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="lg" boxShadow="sm">
              <Stack direction="row" justify="space-between" align="center">
                <Heading size="sm">{contract.name}</Heading>
                <Badge colorPalette={contract.status === 'ACTIVE' ? 'green' : contract.status === 'PENDING' ? 'yellow' : 'gray'}>{contract.status}</Badge>
              </Stack>
              <Text mt={2} color="gray.500" fontSize="xs">Contract ID: {contract.id}</Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Contracts /></ApolloProvider>
}

export default App
