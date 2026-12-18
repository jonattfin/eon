import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'

const MESSAGES = gql`
  query CustomerMessages {
    messages {
      id
      customerId
      subject
      sentAt
      read
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type Message = { id: string; customerId: string; subject: string; sentAt: string; read: boolean }
type MessagesData = { messages: Message[] }
type MessagesProps = { customerId?: string }

function Messages({ customerId }: MessagesProps) {
  const { data, loading, error } = useQuery<MessagesData>(MESSAGES)
  const messages = (data?.messages ?? []).filter(message => !customerId || message.customerId === customerId)
  const unreadCount = messages.filter(message => !message.read).length
  const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <ChakraProvider value={defaultSystem}>
      <Box bg="white" borderWidth="1px" borderColor="#e5e7eb" borderRadius="20px" p={{ base: 4, md: 6 }} boxShadow="0 10px 30px rgba(27,32,40,.05)">
        <Stack direction="row" justify="space-between" align="center" mb={5}>
          <Heading size="lg">Messages</Heading>
          {!loading && <Badge colorPalette={unreadCount ? 'blue' : 'gray'}>{unreadCount} unread</Badge>}
        </Stack>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        {!loading && messages.length === 0 && <Text color="fg.muted">This customer has no messages.</Text>}
        <Stack gap={3}>
          {messages.map(message => (
            <Box key={message.id} p={4} borderWidth="1px" borderColor="#e5e7eb" borderRadius="14px" bg={message.read ? 'white' : '#fafafa'}>
              <Stack direction={{ base: 'column', sm: 'row' }} justify="space-between" align="start" gap={2}>
                <Box>
                  <Text fontWeight={message.read ? 'medium' : 'bold'}>{message.subject}</Text>
                  <Text color="fg.muted" fontSize="sm">{date.format(new Date(message.sentAt))}</Text>
                </Box>
                <Badge colorPalette={message.read ? 'gray' : 'blue'}>{message.read ? 'Read' : 'Unread'}</Badge>
              </Stack>
            </Box>
          ))}
        </Stack>
      </Box>
    </ChakraProvider>
  )
}

function App(props: MessagesProps) {
  return <ApolloProvider client={client}><Messages {...props} /></ApolloProvider>
}

export default App
