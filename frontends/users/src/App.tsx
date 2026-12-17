import { useEffect, useState } from 'react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import './App.css'

function App() {
  const [users, setUsers] = useState<{ id: string; name: string; email: string; status: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ users { id name email status } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setUsers(result.data.users)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Users</Heading>
        {error && <Text role="alert" color="red.600">{error}</Text>}
        {!users.length && !error && <Spinner size="sm" />}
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

export default App
