import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Chart, useChart } from '@chakra-ui/charts'
import { Box, ChakraProvider, Heading, HStack, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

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
const LAST_YEAR = String(new Date().getFullYear() - 1)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Bills({ contractId }: BillsProps) {
  const { data, loading, error } = useQuery<OpenBillsData>(OPEN_BILLS, { variables: { contractId } })
  const bills = data?.openBills ?? EMPTY_BILLS
  const year = bills[0]?.dueDate.slice(0, 4) ?? LAST_YEAR
  const monthlyBills = useMemo(() => {
    const totals = MONTHS.map(month => ({ month, amount: 0 }))

    for (const bill of bills) {
      const month = Number(bill.dueDate.slice(5, 7)) - 1
      if (month >= 0 && month < totals.length) totals[month].amount += bill.amount
    }

    return totals
  }, [bills])
  const chart = useChart({
    data: monthlyBills,
    series: [{ name: 'amount', color: 'purple.solid', label: 'Bills' }],
  })
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
  const total = monthlyBills.reduce((sum, month) => sum + month.amount, 0)

  return (
    <ChakraProvider value={defaultSystem}>
      <Box maxW="900px" mx="auto" py={8} px={4}>
        <Stack gap={1} mb={6}>
          <Heading size="xl">Bills</Heading>
          <Text color="fg.muted">Monthly billed amount for {year}</Text>
        </Stack>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading ? (
          <HStack color="fg.muted"><Spinner size="sm" /><Text>Loading annual bills…</Text></HStack>
        ) : (
          <Box bg="bg.panel" borderWidth="1px" borderColor="border" borderRadius="xl" p={{ base: 4, md: 6 }} boxShadow="sm">
            <Stack gap={1} mb={6}>
              <Text color="fg.muted" fontSize="sm">Total billed</Text>
              <Heading size="2xl">{currency.format(total)}</Heading>
              <Text color="fg.muted" fontSize="sm">{bills.length.toLocaleString()} bills across 12 months</Text>
            </Stack>
            <Chart.Root chart={chart}>
              <ResponsiveContainer width="100%" height={360} minWidth={0}>
                <BarChart data={chart.data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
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
                  <Bar dataKey={chart.key('amount')} fill={chart.color('purple.solid')} radius={[5, 5, 0, 0]} />
                </BarChart>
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
