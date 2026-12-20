using eon.Customers.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace eon.Customers.Api.GraphQL;

public sealed class Query(CustomerDbContext dbContext)
{
    public async Task<IReadOnlyList<Customer>> Customers(CancellationToken cancellationToken)
        => await dbContext.Customers.AsNoTracking()
            .OrderBy(x => x.Id)
            .Select(x => new Customer(x.Id, x.Name, x.Email, x.Status, x.Address, x.Phone))
            .Take(100)
            .ToListAsync(cancellationToken);

    public async Task<Customer?> Customer(string id, CancellationToken cancellationToken)
        => await dbContext.Customers.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new Customer(x.Id, x.Name, x.Email, x.Status, x.Address, x.Phone))
            .FirstOrDefaultAsync(cancellationToken);

    public async Task<CustomerPage> CustomerPage(string? search = null, int page = 1, int pageSize = 10, CancellationToken cancellationToken = default)
    {
        var matches = dbContext.Customers.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            matches = matches.Where(x =>
                EF.Functions.ILike(x.Id, $"%{term}%") ||
                EF.Functions.ILike(x.Name, $"%{term}%") ||
                EF.Functions.ILike(x.Email, $"%{term}%") ||
                EF.Functions.ILike(x.Status, $"%{term}%"));
        }

        var totalCount = await matches.CountAsync(cancellationToken);
        var safePageSize = Math.Clamp(pageSize, 1, 100);
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)safePageSize));
        var safePage = Math.Clamp(page, 1, totalPages);
        var items = await matches
            .OrderBy(x => x.Id)
            .Skip((safePage - 1) * safePageSize)
            .Take(safePageSize)
            .Select(x => new Customer(x.Id, x.Name, x.Email, x.Status, x.Address, x.Phone))
            .ToListAsync(cancellationToken);

        return new CustomerPage(items, totalCount, safePage, safePageSize, totalPages);
    }

    public async Task<Customer> CurrentCustomer(CancellationToken cancellationToken)
        => await dbContext.Customers.AsNoTracking()
            .OrderBy(x => x.Id)
            .Select(x => new Customer(x.Id, x.Name, x.Email, x.Status, x.Address, x.Phone))
            .FirstAsync(cancellationToken);
}

public sealed record Customer(string Id, string Name, string Email, string Status, string Address, string Phone);
public sealed record CustomerPage(
    IReadOnlyList<Customer> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages);
