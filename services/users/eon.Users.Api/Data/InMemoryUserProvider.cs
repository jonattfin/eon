using eon.Users.Api.GraphQL;

namespace eon.Users.Api.Data;

public sealed class InMemoryUserProvider
{
    public IReadOnlyList<User> Users { get; } =
    [
        new("user-1", "Ava Thompson", "ava.thompson@example.com", "ACTIVE"),
        new("user-2", "Noah Williams", "noah.williams@example.com", "ACTIVE"),
        new("user-3", "Mia Johnson", "mia.johnson@example.com", "ACTIVE"),
        new("user-4", "Liam Brown", "liam.brown@example.com", "ACTIVE"),
        new("user-5", "Emma Davis", "emma.davis@example.com", "ACTIVE"),
        new("user-6", "Ethan Miller", "ethan.miller@example.com", "ACTIVE"),
        new("user-7", "Sophia Wilson", "sophia.wilson@example.com", "ACTIVE"),
        new("user-8", "Lucas Moore", "lucas.moore@example.com", "INACTIVE"),
        new("user-9", "Isabella Taylor", "isabella.taylor@example.com", "ACTIVE"),
        new("user-10", "James Anderson", "james.anderson@example.com", "ACTIVE")
    ];
}
