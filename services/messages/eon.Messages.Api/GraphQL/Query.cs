using eon.Messages.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace eon.Messages.Api.GraphQL;

public sealed class Query(MessageDbContext dbContext)
{
    public async Task<IReadOnlyList<Message>> Messages(string? customerId = null, CancellationToken cancellationToken = default)
    {
        var messages = dbContext.Messages.AsNoTracking();
        if (customerId is not null)
            messages = messages.Where(x => x.CustomerId == customerId);
        return await messages.OrderByDescending(x => x.SentAt)
            .Select(x => new Message(x.Id, x.CustomerId, x.Subject, x.SentAt, x.Read))
            .Take(100)
            .ToListAsync(cancellationToken);
    }

    public async Task<MessageSummary> MessageSummary(string? customerId = null, CancellationToken cancellationToken = default)
    {
        var messages = dbContext.Messages.AsNoTracking();
        if (customerId is not null)
            messages = messages.Where(x => x.CustomerId == customerId);
        return new MessageSummary(await messages.CountAsync(x => !x.Read, cancellationToken));
    }
}

public sealed record MessageSummary(int UnreadCount);
public sealed record Message(string Id, string CustomerId, string Subject, string SentAt, bool Read);
