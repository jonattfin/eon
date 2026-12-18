using eon.Consumption.Api.GraphQL;

namespace eon.Consumption.Api.Data;

public sealed class InMemoryConsumptionProvider
{
    private static readonly int HistoryYear = DateTime.UtcNow.Year - 1;

    public IReadOnlyList<ConsumptionReading> Readings { get; } =
    [
        ..Enumerable.Range(1, 100).SelectMany(index =>
            CreateHistory($"customer-{index}", 700 + index * 13.5, index - 1))
    ];

    private static IReadOnlyList<ConsumptionReading> CreateHistory(string customerId, double decemberValue, int offset) =>
        Enumerable.Range(1, 12)
            .Select(month =>
            {
                var variation = month is >= 6 and <= 8
                    ? 0.68 + ((month * 7 + offset * 3) % 9) / 100d
                    : 0.82 + ((month * 7 + offset * 3) % 17) / 100d;
                var value = month == 12 ? decemberValue : Math.Round(decemberValue * variation, 1);
                return new ConsumptionReading($"period-{customerId}-{HistoryYear}-{month:00}", customerId, value, $"{HistoryYear}-{month:00}");
            })
            .ToArray();
}
