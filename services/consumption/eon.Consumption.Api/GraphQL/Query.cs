using eon.Consumption.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace eon.Consumption.Api.GraphQL;

public sealed class Query(ConsumptionDbContext dbContext)
{
    public async Task<IReadOnlyList<ConsumptionReading>> LatestConsumption(string? contractId = null, CancellationToken cancellationToken = default)
    {
        var readings = dbContext.Readings.AsNoTracking();
        if (contractId is not null)
            readings = readings.Where(x => x.ContractId == contractId);
        return await readings.OrderByDescending(x => x.Period)
            .Select(x => new ConsumptionReading(x.PeriodId, x.ContractId, x.KilowattHours, x.Period, x.ContractType, x.Unit))
            .Take(100)
            .ToListAsync(cancellationToken);
    }
}

public sealed record ConsumptionReading(
    string PeriodId,
    string ContractId,
    double KilowattHours,
    string Period,
    string ContractType = "ELECTRICITY",
    string Unit = "kWh");
