namespace eon.Contracts.Api.GraphQL;

public sealed class Query
{
    public IReadOnlyList<Contract> Contracts() =>
        [new("contract-1", "Demo contract", "ACTIVE")];
}

public sealed record Contract(string Id, string Name, string Status);
