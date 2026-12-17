namespace eon.Users.Api.GraphQL;

public sealed class Query
{
    private readonly Data.InMemoryUserProvider _provider;

    public Query(Data.InMemoryUserProvider provider) => _provider = provider;

    public IReadOnlyList<User> Users() => _provider.Users;
    public User CurrentUser() => _provider.Users[0];
}

public sealed record User(string Id, string Name, string Email, string Status);
