using System.Net.Http.Json;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddHttpClient();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();

public sealed class Query
{
    private readonly IHttpClientFactory _httpClientFactory;
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public Query(IHttpClientFactory httpClientFactory) => _httpClientFactory = httpClientFactory;

    public GatewayStatus GatewayStatus() => new("eon-gateway", "Fusion composition pending");
    public Task<Customer> CurrentCustomer() => GetAsync<Customer>("customers", "{ currentCustomer { id name email status } }", "currentCustomer");
    public Task<IReadOnlyList<Customer>> Customers() => GetListAsync<Customer>("customers", "{ customers { id name email status } }", "customers");
    public Task<MessageSummary> MessageSummary() => GetAsync<MessageSummary>("messages", "{ messageSummary { unreadCount } }", "messageSummary");
    public Task<IReadOnlyList<Message>> Messages() => GetListAsync<Message>("messages", "{ messages { id customerId subject sentAt read } }", "messages");
    public Task<IReadOnlyList<Contract>> Contracts() => GetListAsync<Contract>("contracts", "{ contracts { id customerId name status } }", "contracts");
    public Task<IReadOnlyList<ConsumptionReading>> LatestConsumption() => GetListAsync<ConsumptionReading>("consumption", "{ latestConsumption { periodId customerId kilowattHours period } }", "latestConsumption");
    public Task<IReadOnlyList<Bill>> OpenBills() => GetListAsync<Bill>("bills", "{ openBills { id customerId amount status dueDate } }", "openBills");

    private async Task<T> GetAsync<T>(string service, string query, string field)
    {
        var response = await PostGraphQlAsync(service, query);
        return response.GetProperty("data").GetProperty(field).Deserialize<T>(JsonOptions)!;
    }

    private async Task<IReadOnlyList<T>> GetListAsync<T>(string service, string query, string field)
    {
        var response = await PostGraphQlAsync(service, query);
        return response.GetProperty("data").GetProperty(field).Deserialize<List<T>>(JsonOptions)!;
    }

    private async Task<JsonElement> PostGraphQlAsync(string service, string query)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, $"http://{service}/graphql");
        request.Content = JsonContent.Create(new { query });

        using var response = await _httpClientFactory.CreateClient().SendAsync(request);
        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        response.EnsureSuccessStatusCode();
        return json;
    }
}

public sealed record GatewayStatus(string Name, string Status);
public sealed record Customer(string Id, string Name, string Email, string Status);
public sealed record MessageSummary(int UnreadCount);
public sealed record Message(string Id, string CustomerId, string Subject, string SentAt, bool Read);
public sealed record Contract(string Id, string CustomerId, string Name, string Status);
public sealed record ConsumptionReading(string PeriodId, string CustomerId, double KilowattHours, string Period);
public sealed record Bill(string Id, string CustomerId, decimal Amount, string Status, string DueDate);
