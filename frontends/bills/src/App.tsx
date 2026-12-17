import { useEffect, useState } from 'react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import './App.css'

function App() {
  const [bills, setBills] = useState<{ id: string; amount: number; status: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ openBills { id amount status } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setBills(result.data.openBills)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Bills</Heading>
        {error && <Text role="alert" color="red.600">{error}</Text>}
        {!bills.length && !error && <Spinner size="sm" />}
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

export default App
