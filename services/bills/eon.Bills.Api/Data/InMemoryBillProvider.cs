using eon.Bills.Api.GraphQL;

namespace eon.Bills.Api.Data;

public sealed class InMemoryBillProvider
{
    private static readonly int LatestYear = DateTime.UtcNow.Year - 1;

    public IReadOnlyList<Bill> Bills { get; } =
    [
        ..Enumerable.Range(1, 100).SelectMany(index =>
            CreateHistory($"contract-{index}", 55m + index * 0.42m, index - 1)
                .Concat(CreateHistory($"gas-contract-{index}", 35m + index * 0.31m, index - 1)))
    ];

    private static IReadOnlyList<Bill> CreateHistory(string contractId, decimal decemberValue, int offset) =>
        Enumerable.Range(0, 5)
            .SelectMany(yearOffset =>
            {
                var year = LatestYear - 4 + yearOffset;
                var yearScale = 0.88m + yearOffset * 0.035m;
                return Enumerable.Range(1, 12)
                    .Select(month =>
                    {
                        var amount = month == 12
                            ? decemberValue * yearScale
                            : Math.Round(decemberValue * yearScale * (month is >= 6 and <= 8
                                ? 0.68m + ((month * 7 + offset * 3) % 9) / 100m
                                : 0.82m + ((month * 7 + offset * 3) % 17) / 100m), 2);
                        var status = month == 12 ? (offset % 4 == 3 ? "OVERDUE" : "OPEN") : "PAID";
                        return new Bill($"bill-{contractId}-{year}-{month:00}", contractId, amount, status, $"{year}-{month:00}-{10 + (offset % 15):00}");
                    });
            })
            .ToArray();
}
