import { useEffect, useState } from 'react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import './App.css'

function App() {
  const [contracts, setContracts] = useState<{ id: string; name: string; status: string }[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ contracts { id name status } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setContracts(result.data.contracts)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Contracts</Heading>
        {error && <Text role="alert" color="red.600">{error}</Text>}
        {!contracts.length && !error && <Spinner size="sm" />}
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

export default App
