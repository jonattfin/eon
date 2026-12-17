namespace eon.Consumption.Api.GraphQL;

public sealed class Query
{
    public IReadOnlyList<ConsumptionReading> LatestConsumption() =>
        [new("period-1", 1234.5, "2026-12")];
}

public sealed record ConsumptionReading(string PeriodId, double KilowattHours, string Period);
