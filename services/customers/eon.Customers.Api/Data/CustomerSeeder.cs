using Microsoft.EntityFrameworkCore;

namespace eon.Customers.Api.Data;

public sealed class CustomerSeeder(CustomerDbContext dbContext)
{
    public async Task SeedAsync(int customerCount, CancellationToken cancellationToken = default)
    {
        var existingCount = await dbContext.Customers.CountAsync(cancellationToken);
        if (existingCount >= customerCount)
            return;

        var firstNames = new[] { "Ava", "Noah", "Mia", "Liam", "Emma", "Ethan", "Sophia", "Lucas", "Isabella", "James" };
        var lastNames = new[] { "Thompson", "Williams", "Johnson", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson",
            "Martin", "Lee", "Walker", "Hall", "Allen", "Young", "King", "Scott", "Green", "Baker" };

        for (var start = existingCount + 1; start <= customerCount; start += 5000)
        {
            var batch = new List<CustomerEntity>();
            var end = Math.Min(start + 4999, customerCount);
            for (var index = start; index <= end; index++)
            {
                var firstName = firstNames[(index - 1) % firstNames.Length];
                var lastName = lastNames[((index - 1) / firstNames.Length) % lastNames.Length];
                var name = $"{firstName} {lastName}";
                batch.Add(new CustomerEntity
                {
                    Id = $"customer-{index}",
                    Name = name,
                    Email = $"{name.Replace(" ", ".").ToLowerInvariant()}.{index}@example.com",
                    Status = index is 8 or 48 or 88 ? "INACTIVE" : "ACTIVE",
                    Address = $"{100 + index} {lastName} Street, Springfield",
                    Phone = $"+1 555-{100 + (index % 900):000}-{1000 + (index % 9000):0000}",
                    NormalizedName = name.Replace(" ", ".").ToLowerInvariant()
                });
            }

            dbContext.Customers.AddRange(batch);
            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }
}
