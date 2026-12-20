using eon.Contracts.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace eon.Contracts.Api.GraphQL;

public sealed class Query(ContractDbContext dbContext)
{
    public async Task<IReadOnlyList<Contract>> Contracts(string? customerId = null, CancellationToken cancellationToken = default)
    {
        var contracts = dbContext.Contracts.AsNoTracking();
        if (customerId is not null)
            contracts = contracts.Where(x => x.CustomerId == customerId);
        return await contracts.OrderBy(x => x.Id)
            .Select(x => new Contract(x.Id, x.CustomerId, x.Name, x.Status, x.ContractType, x.Address))
            .ToListAsync(cancellationToken);
    }
}

public sealed record Contract(string Id, string CustomerId, string Name, string Status, string ContractType = "ELECTRICITY", string Address = "");
