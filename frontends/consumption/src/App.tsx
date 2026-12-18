import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, ChakraProvider, Heading, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'

const LATEST_CONSUMPTION = gql`
  query LatestConsumption {
    latestConsumption {
      periodId
      kilowattHours
      period
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type LatestConsumptionData = {
  latestConsumption: { periodId: string; kilowattHours: number; period: string }[]
}

function Consumption() {
  const { data, loading, error } = useQuery<LatestConsumptionData>(LATEST_CONSUMPTION)
  const readings = data?.latestConsumption ?? []

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="640px" mx="auto" py={8} px={4}>
        <Heading size="lg" mb={6}>Consumption</Heading>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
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

function App() {
  return <ApolloProvider client={client}><Consumption /></ApolloProvider>
}

export default App
