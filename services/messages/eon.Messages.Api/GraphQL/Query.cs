namespace eon.Messages.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryMessageProvider _provider;

    public Query(Data.InMemoryMessageProvider provider) => _provider = provider;

    public IReadOnlyList<Message> Messages() => _provider.Messages;
    public MessageSummary MessageSummary() => new(_provider.Messages.Count(m => !m.Read));
}

public sealed record MessageSummary(int UnreadCount);
public sealed record Message(string Id, string CustomerId, string Subject, string SentAt, bool Read);
