namespace eon.Bills.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryBillProvider _provider;

    public Query(Data.InMemoryBillProvider provider) => _provider = provider;

    public IReadOnlyList<Bill> OpenBills() => _provider.Bills;
}

public sealed record Bill(string Id, string CustomerId, decimal Amount, string Status, string DueDate);
