namespace eon.Bills.Api.GraphQL;

public sealed class Query
{
    public IReadOnlyList<Bill> OpenBills() =>
        [new("bill-1", 42.75m, "OPEN")];
}

public sealed record Bill(string Id, decimal Amount, string Status);
