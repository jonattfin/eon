import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Box, ChakraProvider, Heading, Spinner, Text, defaultSystem } from '@chakra-ui/react'

const MESSAGE_SUMMARY = gql`
  query MessageSummary {
    messageSummary {
      unreadCount
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type MessageSummaryData = {
  messageSummary: { unreadCount: number }
}

function Messages() {
  const { data, loading, error } = useQuery<MessageSummaryData>(MESSAGE_SUMMARY)
  const unreadCount = data?.messageSummary.unreadCount

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Messages</Heading>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        {unreadCount !== undefined && (
          <Box p={6} bg="blue.50" borderWidth="1px" borderColor="blue.200" borderRadius="xl" textAlign="center">
            <Heading size="2xl" color="blue.700">{unreadCount}</Heading>
            <Text mt={1} color="blue.700" fontWeight="medium">Unread messages</Text>
          </Box>
        )}
      </Box>
    </ChakraProvider>
  )
}

function App() {
  return <ApolloProvider client={client}><Messages /></ApolloProvider>
}

export default App
