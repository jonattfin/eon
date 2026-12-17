namespace eon.Users.Api.GraphQL;

public sealed class Query
{
    public User CurrentUser() =>
        new("1", "Demo User", "demo@example.com");
}

public sealed record User(string Id, string Name, string Email);
