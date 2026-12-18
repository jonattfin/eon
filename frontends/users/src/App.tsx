import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'

const USERS = gql`
  query Users {
    users {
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

type UsersData = {
  users: { id: string; name: string; email: string; status: string }[]
}

function Users() {
  const { data, loading, error } = useQuery<UsersData>(USERS)
  const users = data?.users ?? []

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Users</Heading>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        <Stack gap={3}>
          {users.map(user => (
            <Box key={user.id} p={4} bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="lg" boxShadow="sm">
              <Stack direction="row" justify="space-between" align="start">
                <Box>
                  <Heading size="sm">{user.name}</Heading>
                  <Text color="gray.600" fontSize="sm">{user.email}</Text>
                </Box>
                <Badge colorPalette={user.status === 'ACTIVE' ? 'green' : 'gray'}>{user.status}</Badge>
              </Stack>
              <Text mt={2} color="gray.500" fontSize="xs">ID: {user.id}</Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Users /></ApolloProvider>
}

export default App
