using eon.Contracts.Api.GraphQL;

namespace eon.Contracts.Api.Data;

public sealed class InMemoryContractProvider
{
    public IReadOnlyList<Contract> Contracts { get; } =
    [
        new("contract-1", "user-1", "Residential electricity plan", "ACTIVE"),
        new("contract-2", "user-2", "Residential electricity plan", "ACTIVE"),
        new("contract-3", "user-3", "Green energy plan", "ACTIVE"),
        new("contract-4", "user-4", "Residential electricity plan", "ACTIVE"),
        new("contract-5", "user-5", "Fixed tariff plan", "ACTIVE"),
        new("contract-6", "user-6", "Green energy plan", "ACTIVE"),
        new("contract-7", "user-7", "Fixed tariff plan", "ACTIVE"),
        new("contract-8", "user-8", "Residential electricity plan", "CANCELLED"),
        new("contract-9", "user-9", "Green energy plan", "ACTIVE"),
        new("contract-10", "user-10", "Fixed tariff plan", "PENDING")
    ];
}
