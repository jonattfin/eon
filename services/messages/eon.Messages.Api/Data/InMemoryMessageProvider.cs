using eon.Messages.Api.GraphQL;

namespace eon.Messages.Api.Data;

public sealed class InMemoryMessageProvider
{
    public IReadOnlyList<Message> Messages { get; } =
    [
        ..CreateMessages()
    ];

    private static IReadOnlyList<Message> CreateMessages() =>
        Enumerable.Range(1, 100)
            .SelectMany(index =>
            {
                var subjects = (index % 4) switch
                {
                    0 => new[] { "Payment received", "December bill is ready" },
                    1 => new[] { "Meter reading accepted", "Consumption summary" },
                    2 => new[] { "Contract renewal options", "Your tariff details" },
                    _ => new[] { "Welcome to your account", "New account notification" }
                };
                return subjects.Select((subject, itemIndex) =>
                    new Message($"message-{index}-{itemIndex + 1}", $"customer-{index}", subject,
                        $"2026-12-{(25 - index % 20):00}T{(9 + itemIndex):00}:00:00Z", itemIndex == 1));
            })
            .ToArray();
}
