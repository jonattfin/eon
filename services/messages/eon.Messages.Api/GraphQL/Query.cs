namespace eon.Messages.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryMessageProvider _provider;

    public Query(Data.InMemoryMessageProvider provider) => _provider = provider;

    public IReadOnlyList<Message> Messages(string? customerId = null) =>
        customerId is null
            ? _provider.Messages
            : _provider.Messages.Where(message => message.CustomerId == customerId).ToArray();

    public MessageSummary MessageSummary(string? customerId = null) =>
        new(Messages(customerId).Count(message => !message.Read));
}

public sealed record MessageSummary(int UnreadCount);
public sealed record Message(string Id, string CustomerId, string Subject, string SentAt, bool Read);
