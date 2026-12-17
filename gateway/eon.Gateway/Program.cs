var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();

public sealed class Query
{
    public GatewayStatus GatewayStatus() => new("eon-gateway", "Fusion composition pending");
    public User CurrentUser() => new("1", "Demo User", "demo@example.com");
    public MessageSummary MessageSummary() => new(0);
    public IReadOnlyList<Contract> Contracts() =>
        [new("contract-1", "Demo contract", "ACTIVE")];
    public IReadOnlyList<ConsumptionReading> LatestConsumption() =>
        [new("period-1", 1234.5, "2026-12")];
    public IReadOnlyList<Bill> OpenBills() =>
        [new("bill-1", 42.75m, "OPEN")];
}

public sealed record GatewayStatus(string Name, string Status);
public sealed record User(string Id, string Name, string Email);
public sealed record MessageSummary(int UnreadCount);
public sealed record Contract(string Id, string Name, string Status);
public sealed record ConsumptionReading(string PeriodId, double KilowattHours, string Period);
public sealed record Bill(string Id, decimal Amount, string Status);
