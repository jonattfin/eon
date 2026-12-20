namespace eon.Contracts.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryContractProvider _provider;

    public Query(Data.InMemoryContractProvider provider) => _provider = provider;

    public IReadOnlyList<Contract> Contracts(string? customerId = null) =>
        customerId is null
            ? _provider.Contracts
            : _provider.Contracts.Where(contract => contract.CustomerId == customerId).ToArray();
}

public sealed record Contract(string Id, string CustomerId, string Name, string Status, string ContractType = "ELECTRICITY", string Address = "");
