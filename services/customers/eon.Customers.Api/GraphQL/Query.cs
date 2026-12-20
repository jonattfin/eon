namespace eon.Customers.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryCustomerProvider _provider;

    public Query(Data.InMemoryCustomerProvider provider) => _provider = provider;

    public IReadOnlyList<Customer> Customers() => _provider.Customers;
    public Customer? Customer(string id) => _provider.Customers.FirstOrDefault(customer => customer.Id == id);

    public CustomerPage CustomerPage(string? search = null, int page = 1, int pageSize = 10)
    {
        var matches = _provider.Customers.AsEnumerable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            matches = matches.Where(customer =>
                customer.Id.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                customer.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                customer.Email.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                customer.Status.Contains(term, StringComparison.OrdinalIgnoreCase));
        }

        var matchingCustomers = matches.ToArray();
        var safePageSize = Math.Clamp(pageSize, 1, 100);
        var totalPages = Math.Max(1, (int)Math.Ceiling(matchingCustomers.Length / (double)safePageSize));
        var safePage = Math.Clamp(page, 1, totalPages);
        var items = matchingCustomers
            .Skip((safePage - 1) * safePageSize)
            .Take(safePageSize)
            .ToArray();

        return new CustomerPage(items, matchingCustomers.Length, safePage, safePageSize, totalPages);
    }

    public Customer CurrentCustomer() => _provider.Customers[0];
}

public sealed record Customer(string Id, string Name, string Email, string Status, string Address, string Phone);
public sealed record CustomerPage(
    IReadOnlyList<Customer> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages);
