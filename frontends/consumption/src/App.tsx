import { useEffect, useState } from 'react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import './App.css'

function App() {
  const [readings, setReadings] = useState<{ periodId: string; kilowattHours: number; period: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ latestConsumption { periodId kilowattHours period } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setReadings(result.data.latestConsumption)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Consumption</Heading>
        {error && <Text role="alert" color="red.600">{error}</Text>}
        {!readings.length && !error && <Spinner size="sm" />}
        <Stack gap={3}>
          {readings.map(reading => (
            <Box key={reading.periodId} p={4} bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="lg" boxShadow="sm">
              <Stack direction="row" justify="space-between" align="center">
                <Heading size="md">{reading.kilowattHours.toLocaleString()} kWh</Heading>
                <Badge colorPalette="blue">{reading.period}</Badge>
              </Stack>
              <Text mt={2} color="gray.500" fontSize="xs">Period ID: {reading.periodId}</Text>
            </Box>
          ))}
        </Stack>
      </Box>
    </ChakraProvider>
  )
}

export default App
