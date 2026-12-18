using eon.Bills.Api.GraphQL;

namespace eon.Bills.Api.Data;

public sealed class InMemoryBillProvider
{
    private static readonly int HistoryYear = DateTime.UtcNow.Year - 1;

    public IReadOnlyList<Bill> Bills { get; } =
    [
        ..Enumerable.Range(1, 100).SelectMany(index =>
            CreateHistory($"contract-{index}", 55m + index * 0.42m, index - 1))
    ];

    private static IReadOnlyList<Bill> CreateHistory(string contractId, decimal decemberValue, int offset) =>
        Enumerable.Range(1, 12)
            .Select(month =>
            {
                var amount = month == 12
                    ? decemberValue
                    : Math.Round(decemberValue * (month is >= 6 and <= 8
                        ? 0.68m + ((month * 7 + offset * 3) % 9) / 100m
                        : 0.82m + ((month * 7 + offset * 3) % 17) / 100m), 2);
                var status = month == 12 ? (offset % 4 == 3 ? "OVERDUE" : "OPEN") : "PAID";
                return new Bill($"bill-{contractId}-{HistoryYear}-{month:00}", contractId, amount, status, $"{HistoryYear}-{month:00}-{10 + (offset % 15):00}");
            })
            .ToArray();
}
