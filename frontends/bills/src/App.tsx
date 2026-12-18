import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Chart, useChart } from '@chakra-ui/charts'
import { Box, ChakraProvider, Heading, HStack, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import { useMemo } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const OPEN_BILLS = gql`
  query OpenBills($contractId: String) {
    openBills(contractId: $contractId) {
      id
      amount
      dueDate
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type OpenBillsData = {
  openBills: { id: string; amount: number; dueDate: string }[]
}
type BillsProps = { contractId?: string }

const EMPTY_BILLS: OpenBillsData['openBills'] = []
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEAR_COLORS = [
  { stroke: '#94a3b8', start: '#94a3b8', end: '#cbd5e1' },
  { stroke: '#60a5fa', start: '#60a5fa', end: '#bfdbfe' },
  { stroke: '#8b5cf6', start: '#8b5cf6', end: '#ddd6fe' },
  { stroke: '#f59e0b', start: '#f59e0b', end: '#fde68a' },
  { stroke: '#10b981', start: '#10b981', end: '#a7f3d0' },
]

function Bills({ contractId }: BillsProps) {
  const { data, loading, error } = useQuery<OpenBillsData>(OPEN_BILLS, { variables: { contractId } })
  const bills = data?.openBills ?? EMPTY_BILLS
  const { monthlyBills, years } = useMemo(() => {
    const foundYears = Array.from(new Set(bills.map(bill => bill.dueDate.slice(0, 4))))
      .sort()
      .slice(-5)
    const totals = MONTHS.map((month, monthIndex) => {
      const row: Record<string, number | string> = { month }
      for (const year of foundYears) {
        row[year] = bills
          .filter(bill => bill.dueDate.slice(0, 4) === year && Number(bill.dueDate.slice(5, 7)) - 1 === monthIndex)
          .reduce((sum, bill) => sum + bill.amount, 0)
      }
      return row
    })
    return { monthlyBills: totals, years: foundYears }
  }, [bills])
  const chart = useChart({
    data: monthlyBills,
    series: years.map(year => ({ name: year, color: 'gray.solid', label: year })),
  })
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
  const total = bills.reduce((sum, bill) => sum + bill.amount, 0)

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="900px" mx="auto" py={2} px={0}>
        <Stack gap={1} mb={6}>
          <Heading size="xl">Bills</Heading>
          <Text color="fg.muted">Monthly billed amount over the last five years</Text>
          <HStack gap={4} mt={3} wrap="wrap">
            {years.map((year, index) => (
              <HStack key={year} gap={2}>
                <Box w="10px" h="10px" borderRadius="full" bg={YEAR_COLORS[index].stroke} />
                <Text fontSize="xs" color="fg.muted">{year}</Text>
              </HStack>
            ))}
          </HStack>
        </Stack>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading ? (
          <HStack color="fg.muted"><Spinner size="sm" /><Text>Loading annual bills…</Text></HStack>
        ) : (
          <Box bg="white" borderWidth="1px" borderColor="#e5e7eb" borderRadius="20px" p={{ base: 4, md: 6 }} boxShadow="0 10px 30px rgba(27,32,40,.05)">
            <Stack gap={1} mb={6}>
              <Text color="fg.muted" fontSize="sm">Total billed</Text>
              <Heading size="2xl">{currency.format(total)}</Heading>
              <Text color="fg.muted" fontSize="sm">{bills.length.toLocaleString()} bills across five years</Text>
            </Stack>
            <Chart.Root chart={chart}>
              <ResponsiveContainer width="100%" height={360} minWidth={0}>
                <AreaChart data={chart.data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                  <defs>
                    {years.map((year, index) => (
                      <Chart.Gradient
                        key={year}
                        id={`bills-gradient-${year}`}
                        stops={[
                          { offset: '0%', color: YEAR_COLORS[index].start, opacity: 0.42 },
                          { offset: '100%', color: YEAR_COLORS[index].end, opacity: 0.04 },
                        ]}
                      />
                    ))}
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={value => currency.format(Number(value))}
                    width={64}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--chakra-colors-bg-muted)' }}
                    content={<Chart.Tooltip formatter={value => currency.format(Number(value))} />}
                  />
                  {years.map((year, index) => (
                    <Area
                      key={year}
                      type="monotone"
                      dataKey={year}
                      name={year}
                      stroke={YEAR_COLORS[index].stroke}
                      strokeWidth={2.5}
                      fill={`url(#bills-gradient-${year})`}
                      activeDot={{ r: 5 }}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </Chart.Root>
          </Box>
        )}
      </Box>
    </ChakraProvider>
  )
}

function App(props: BillsProps) {
  return <ApolloProvider client={client}><Bills {...props} /></ApolloProvider>
}

export default App
