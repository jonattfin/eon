namespace eon.Messages.Api.GraphQL;

public sealed class Query
{
    public MessageSummary MessageSummary() => new(0);
}

public sealed record MessageSummary(int UnreadCount);
