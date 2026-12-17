using eon.Consumption.Api.GraphQL;

namespace eon.Consumption.Api.Data;

public sealed class InMemoryConsumptionProvider
{
    public IReadOnlyList<ConsumptionReading> Readings { get; } =
    [
        new("period-1", "user-1", 1234.5, "2026-12"),
        new("period-2", "user-2", 1450.2, "2026-12"),
        new("period-3", "user-3", 987.8, "2026-12"),
        new("period-4", "user-4", 1685.1, "2026-12"),
        new("period-5", "user-5", 1320.9, "2026-12"),
        new("period-6", "user-6", 842.3, "2026-12"),
        new("period-7", "user-7", 1510.6, "2026-12"),
        new("period-8", "user-8", 760.4, "2026-12"),
        new("period-9", "user-9", 1195.7, "2026-12"),
        new("period-10", "user-10", 1378.0, "2026-12")
    ];
}
