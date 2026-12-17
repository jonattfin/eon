using eon.Messages.Api.GraphQL;

namespace eon.Messages.Api.Data;

public sealed class InMemoryMessageProvider
{
    public IReadOnlyList<Message> Messages { get; } =
    [
        new("message-1", "user-1", "Your December bill is ready", "2026-12-16T09:00:00Z", false),
        new("message-2", "user-2", "Payment received", "2026-12-15T14:30:00Z", true),
        new("message-3", "user-3", "Contract renewal options", "2026-12-14T10:15:00Z", false),
        new("message-4", "user-4", "Overdue balance reminder", "2026-12-13T08:45:00Z", false),
        new("message-5", "user-5", "Meter reading accepted", "2026-12-12T16:20:00Z", true),
        new("message-6", "user-6", "Thank you for your payment", "2026-12-11T11:10:00Z", true),
        new("message-7", "user-7", "New green tariff available", "2026-12-10T13:00:00Z", false),
        new("message-8", "user-8", "Contract cancellation confirmed", "2026-12-09T09:25:00Z", true),
        new("message-9", "user-9", "Consumption summary", "2026-12-08T17:40:00Z", false),
        new("message-10", "user-10", "Welcome to your account", "2026-12-07T12:05:00Z", true)
    ];
}
