import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Chart, useChart } from '@chakra-ui/charts'
import { Box, ChakraProvider, Heading, HStack, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const LATEST_CONSUMPTION = gql`
  query LatestConsumption($contractId: String) {
    latestConsumption(contractId: $contractId) {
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
type ConsumptionProps = { contractId?: string }

const EMPTY_READINGS: LatestConsumptionData['latestConsumption'] = []
const LAST_YEAR = String(new Date().getFullYear() - 1)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Consumption({ contractId }: ConsumptionProps) {
  const { data, loading, error } = useQuery<LatestConsumptionData>(LATEST_CONSUMPTION, { variables: { contractId } })
  const readings = data?.latestConsumption ?? EMPTY_READINGS
  const year = readings[0]?.period.slice(0, 4) ?? LAST_YEAR
  const monthlyConsumption = useMemo(() => {
    const totals = MONTHS.map(month => ({ month, kilowattHours: 0 }))

    for (const reading of readings) {
      const month = Number(reading.period.slice(5, 7)) - 1
      if (month >= 0 && month < totals.length) totals[month].kilowattHours += reading.kilowattHours
    }

    return totals
  }, [readings])
  const chart = useChart({
    data: monthlyConsumption,
    series: [{ name: 'kilowattHours', color: 'blue.solid', label: 'Consumption' }],
  })
  const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 0 })
  const total = monthlyConsumption.reduce((sum, month) => sum + month.kilowattHours, 0)

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="900px" mx="auto" py={8} px={4}>
        <Stack gap={1} mb={6}>
          <Heading size="xl">Consumption</Heading>
          <Text color="fg.muted">Monthly electricity consumption for {year}</Text>
        </Stack>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading ? (
          <HStack color="fg.muted"><Spinner size="sm" /><Text>Loading annual consumption…</Text></HStack>
        ) : (
          <Box bg="bg.panel" borderWidth="1px" borderColor="border" borderRadius="xl" p={{ base: 4, md: 6 }} boxShadow="sm">
            <Stack gap={1} mb={6}>
              <Text color="fg.muted" fontSize="sm">Total consumption</Text>
              <Heading size="2xl">{number.format(total)} kWh</Heading>
              <Text color="fg.muted" fontSize="sm">{readings.length.toLocaleString()} readings across 12 months</Text>
            </Stack>
            <Chart.Root chart={chart}>
              <ResponsiveContainer width="100%" height={360} minWidth={0}>
                <BarChart data={chart.data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={value => `${compactNumber.format(Number(value))}`}
                    width={56}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--chakra-colors-bg-muted)' }}
                    content={<Chart.Tooltip formatter={value => `${number.format(Number(value))} kWh`} />}
                  />
                  <Bar
                    dataKey={chart.key('kilowattHours')}
                    fill={chart.color('blue.solid')}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Chart.Root>
          </Box>
        )}
      </Box>
    </ChakraProvider>
  )
}

function App(props: ConsumptionProps) {
  return <ApolloProvider client={client}><Consumption {...props} /></ApolloProvider>
}

export default App
