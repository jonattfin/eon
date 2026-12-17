using eon.Bills.Api.GraphQL;

namespace eon.Bills.Api.Data;

public sealed class InMemoryBillProvider
{
    public IReadOnlyList<Bill> Bills { get; } =
    [
        new("bill-1", "user-1", 84.25m, "OPEN", "2027-01-15"),
        new("bill-2", "user-2", 96.40m, "PAID", "2026-12-15"),
        new("bill-3", "user-3", 72.18m, "OPEN", "2027-01-18"),
        new("bill-4", "user-4", 103.67m, "OVERDUE", "2026-12-20"),
        new("bill-5", "user-5", 88.92m, "OPEN", "2027-01-22"),
        new("bill-6", "user-6", 64.55m, "PAID", "2026-12-24"),
        new("bill-7", "user-7", 110.30m, "OPEN", "2027-01-25"),
        new("bill-8", "user-8", 58.10m, "CANCELLED", "2026-12-28"),
        new("bill-9", "user-9", 79.44m, "OPEN", "2027-01-30"),
        new("bill-10", "user-10", 92.75m, "OPEN", "2027-02-02")
    ];
}
