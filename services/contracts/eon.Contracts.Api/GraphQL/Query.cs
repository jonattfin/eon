namespace eon.Contracts.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryContractProvider _provider;

    public Query(Data.InMemoryContractProvider provider) => _provider = provider;

    public IReadOnlyList<Contract> Contracts() => _provider.Contracts;
}

public sealed record Contract(string Id, string CustomerId, string Name, string Status);
