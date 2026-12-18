namespace eon.Bills.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryBillProvider _provider;

    public Query(Data.InMemoryBillProvider provider) => _provider = provider;

    public IReadOnlyList<Bill> OpenBills(string? contractId = null) =>
        contractId is null
            ? _provider.Bills
            : _provider.Bills.Where(bill => bill.ContractId == contractId).ToArray();
}

public sealed record Bill(string Id, string ContractId, decimal Amount, string Status, string DueDate);
