using eon.Bills.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace eon.Bills.Api.GraphQL;

public sealed class Query(BillDbContext dbContext)
{
    public async Task<IReadOnlyList<Bill>> OpenBills(string? contractId = null, CancellationToken cancellationToken = default)
    {
        var bills = dbContext.Bills.AsNoTracking();
        if (contractId is not null)
            bills = bills.Where(x => x.ContractId == contractId);
        return await bills.Where(x => x.Status == "OPEN" || x.Status == "OVERDUE")
            .OrderBy(x => x.DueDate)
            .Select(x => new Bill(x.Id, x.ContractId, x.Amount, x.Status, x.DueDate))
            .Take(100)
            .ToListAsync(cancellationToken);
    }
}

public sealed record Bill(string Id, string ContractId, decimal Amount, string Status, string DueDate);
