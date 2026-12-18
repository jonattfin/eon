namespace eon.Consumption.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryConsumptionProvider _provider;

    public Query(Data.InMemoryConsumptionProvider provider) => _provider = provider;

    public IReadOnlyList<ConsumptionReading> LatestConsumption() => _provider.Readings;
}

public sealed record ConsumptionReading(string PeriodId, string CustomerId, double KilowattHours, string Period);
