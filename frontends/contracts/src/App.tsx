import { ApolloClient, HttpLink, InMemoryCache, gql } from '@apollo/client'
import { ApolloProvider, useQuery } from '@apollo/client/react'
import { Badge, Box, Button, ChakraProvider, Heading, HStack, Spinner, Stack, Text, defaultSystem } from '@chakra-ui/react'
import { Suspense, lazy, useState } from 'react'

const BillsApp = lazy(() => import('bills/BillsApp'))
const ConsumptionApp = lazy(() => import('consumption/ConsumptionApp'))

const CONTRACTS = gql`
  query Contracts($customerId: String) {
    contracts(customerId: $customerId) {
      id
      name
      status
      contractType
      address
    }
  }
`

const client = new ApolloClient({
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})

type Contract = { id: string; name: string; status: string; contractType: string; address: string }
type ContractsData = { contracts: Contract[] }
type ContractsProps = { customerId?: string }
type ContractDetail = 'bills' | 'consumption'

function Contracts({ customerId }: ContractsProps) {
  const { data, loading, error } = useQuery<ContractsData>(CONTRACTS, { variables: { customerId } })
  const contracts = data?.contracts ?? []
  const [requestedContractId, setRequestedContractId] = useState<string>()
  const [detail, setDetail] = useState<ContractDetail>('bills')
  const selectedContract = contracts.find(contract => contract.id === requestedContractId) ?? contracts[0]

  return (
    <ChakraProvider value={defaultSystem}>
      <Box bg="white" borderWidth="1px" borderColor="#e5e7eb" borderRadius="20px" p={{ base: 4, md: 6 }} boxShadow="0 10px 30px rgba(27,32,40,.05)">
        <Stack gap={1} mb={5}>
          <Heading size="lg">Contracts</Heading>
          <Text color="fg.muted">Choose a contract to view its bills and consumption.</Text>
        </Stack>
        {error && <Text role="alert" color="red.600">{error.message}</Text>}
        {loading && <Spinner size="sm" />}
        {!loading && contracts.length === 0 && <Text color="fg.muted">This customer has no contracts.</Text>}
        {selectedContract && (
          <Stack gap={6}>
            <Stack direction={{ base: 'column', md: 'row' }} gap={3}>
              {contracts.map(contract => {
                const selected = contract.id === selectedContract.id
                return (
                  <Button
                    key={contract.id}
                    variant={selected ? 'solid' : 'outline'}
                    colorPalette={selected ? 'gray' : 'gray'}
                    bg={selected ? '#1b2028' : 'white'}
                    color={selected ? 'white' : '#1b2028'}
                    borderColor={selected ? '#1b2028' : '#e5e7eb'}
                    borderRadius="14px"
                    boxShadow={selected ? '0 8px 20px rgba(27,32,40,.12)' : 'none'}
                    justifyContent="space-between"
                    h="auto"
                    p={4}
                    onClick={() => setRequestedContractId(contract.id)}
                  >
                    <Box textAlign="left">
                      <Text fontWeight="bold">{contract.name}</Text>
                      <Text fontSize="xs" color={selected ? 'whiteAlpha.700' : 'fg.muted'}>
                        {contract.contractType === 'GAS' ? 'Gas' : 'Energy'} · {contract.id}
                      </Text>
                      <Text fontSize="xs" color={selected ? 'whiteAlpha.700' : 'fg.muted'} mt={1}>
                        {contract.address}
                      </Text>
                    </Box>
                    <Badge colorPalette={contract.status === 'ACTIVE' ? 'green' : contract.status === 'PENDING' ? 'yellow' : 'gray'}>
                      {contract.status}
                    </Badge>
                  </Button>
                )
              })}
            </Stack>

            <Box borderTopWidth="1px" borderColor="border" pt={5}>
              <HStack gap={2} mb={4}>
                <Button size="sm" variant={detail === 'bills' ? 'solid' : 'ghost'} colorPalette="gray" borderRadius="full" onClick={() => setDetail('bills')}>
                  Bills
                </Button>
                <Button size="sm" variant={detail === 'consumption' ? 'solid' : 'ghost'} colorPalette="gray" borderRadius="full" onClick={() => setDetail('consumption')}>
                  Consumption
                </Button>
              </HStack>
              <Suspense fallback={<Spinner size="sm" />}>
                {detail === 'bills'
                  ? <BillsApp contractId={selectedContract.id} />
                  : <ConsumptionApp contractId={selectedContract.id} />}
              </Suspense>
            </Box>
          </Stack>
        )}
      </Box>
    </ChakraProvider>
  )
}

function App(props: ContractsProps) {
  return <ApolloProvider client={client}><Contracts {...props} /></ApolloProvider>
}

export default App
