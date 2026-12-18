using eon.Contracts.Api.GraphQL;

namespace eon.Contracts.Api.Data;

public sealed class InMemoryContractProvider
{
    public IReadOnlyList<Contract> Contracts { get; } =
    [
        ..CreateContracts()
    ];

    private static IReadOnlyList<Contract> CreateContracts() =>
        Enumerable.Range(1, 100)
            .Select(index =>
            {
                var plan = (index % 3) switch
                {
                    0 => "Fixed tariff plan",
                    1 => "Green energy plan",
                    _ => "Residential electricity plan"
                };
                var status = index is 8 or 48 or 88 ? "CANCELLED" : index % 20 == 0 ? "PENDING" : "ACTIVE";
                return new Contract($"contract-{index}", $"customer-{index}", plan, status);
            })
            .ToArray();
}
