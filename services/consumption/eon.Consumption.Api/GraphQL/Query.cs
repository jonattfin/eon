namespace eon.Consumption.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryConsumptionProvider _provider;

    public Query(Data.InMemoryConsumptionProvider provider) => _provider = provider;

    public IReadOnlyList<ConsumptionReading> LatestConsumption(string? contractId = null) =>
        contractId is null
            ? _provider.Readings
            : _provider.Readings.Where(reading => reading.ContractId == contractId).ToArray();
}

public sealed record ConsumptionReading(
    string PeriodId,
    string ContractId,
    double KilowattHours,
    string Period,
    string ContractType = "ELECTRICITY",
    string Unit = "kWh");
