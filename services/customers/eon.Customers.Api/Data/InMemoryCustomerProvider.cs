using eon.Customers.Api.GraphQL;

namespace eon.Customers.Api.Data;

public sealed class InMemoryCustomerProvider
{
    public IReadOnlyList<Customer> Customers { get; } =
    [
        ..CreateCustomers()
    ];

    private static IReadOnlyList<Customer> CreateCustomers()
    {
        var firstNames = new[] { "Ava", "Noah", "Mia", "Liam", "Emma", "Ethan", "Sophia", "Lucas", "Isabella", "James" };
        var lastNames = new[] { "Thompson", "Williams", "Johnson", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson",
            "Martin", "Lee", "Walker", "Hall", "Allen", "Young", "King", "Scott", "Green", "Baker" };

        return Enumerable.Range(1, 100)
            .Select(index =>
            {
                var firstName = firstNames[(index - 1) % firstNames.Length];
                var lastName = lastNames[((index - 1) / firstNames.Length) % lastNames.Length];
                var status = index is 8 or 48 or 88 ? "INACTIVE" : "ACTIVE";
                var name = index <= 10
                    ? index switch
                    {
                        1 => "Ava Thompson",
                        2 => "Noah Williams",
                        3 => "Mia Johnson",
                        4 => "Liam Brown",
                        5 => "Emma Davis",
                        6 => "Ethan Miller",
                        7 => "Sophia Wilson",
                        8 => "Lucas Moore",
                        9 => "Isabella Taylor",
                        _ => "James Anderson"
                    }
                    : $"{firstName} {lastName}";
                var normalizedName = name.Replace(" ", ".").ToLowerInvariant();
                var address = $"{100 + index} {lastName} Street, Springfield";
                var phone = $"+1 555-{100 + index:000}-{1000 + index:0000}";
                return new Customer($"customer-{index}", name, $"{normalizedName}@example.com", status, address, phone);
            })
            .ToArray();
    }
}
