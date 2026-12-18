namespace eon.Customers.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryCustomerProvider _provider;

    public Query(Data.InMemoryCustomerProvider provider) => _provider = provider;

    public IReadOnlyList<Customer> Customers() => _provider.Customers;
    public Customer CurrentCustomer() => _provider.Customers[0];
}

public sealed record Customer(string Id, string Name, string Email, string Status);
