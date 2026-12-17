import { useEffect, useState } from 'react'
import { Box, ChakraProvider, Heading, Spinner, Text, defaultSystem } from '@chakra-ui/react'
import './App.css'

function App() {
  const [unreadCount, setUnreadCount] = useState<number>()
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ messageSummary { unreadCount } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setUnreadCount(result.data.messageSummary.unreadCount)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Messages</Heading>
        {error && <Text role="alert" color="red.600">{error}</Text>}
        {unreadCount === undefined && !error && <Spinner size="sm" />}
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

export default App
