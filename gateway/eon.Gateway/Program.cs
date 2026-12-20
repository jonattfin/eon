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
app.MapGet("/system-health", async (IHttpClientFactory httpClientFactory) =>
{
    var services = new[] { "customers", "messages", "contracts", "consumption", "bills" };
    var results = new List<(string Service, bool Healthy)>();

    foreach (var service in services)
    {
        try
        {
            using var client = httpClientFactory.CreateClient();
            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(2));
            using var response = await client.GetAsync($"http://{service}/health", timeout.Token);
            results.Add((service, response.IsSuccessStatusCode));
        }
        catch
        {
            results.Add((service, false));
        }
    }

    var healthyCount = results.Count(result => result.Healthy);
    var status = healthyCount == services.Length ? "operational" : healthyCount == 0 ? "offline" : "degraded";
    var serviceStatuses = results.Select(result => new { service = result.Service, healthy = result.Healthy });

    return Results.Json(new { status, healthyCount, totalCount = services.Length, services = serviceStatuses });
});

app.Run();

public sealed class Query
{
    private readonly IHttpClientFactory _httpClientFactory;
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public Query(IHttpClientFactory httpClientFactory) => _httpClientFactory = httpClientFactory;

    public GatewayStatus GatewayStatus() => new("eon-gateway", "Fusion composition pending");
    public Task<Customer> CurrentCustomer() => GetAsync<Customer>("customers", "{ currentCustomer { id name email status address phone } }", "currentCustomer");
    public Task<IReadOnlyList<Customer>> Customers() => GetListAsync<Customer>("customers", "{ customers { id name email status address phone } }", "customers");
    public async Task<Customer?> Customer(string id)
    {
        var response = await PostGraphQlAsync(
            "customers",
            "query Customer($id: String!) { customer(id: $id) { id name email status address phone } }",
            new { id });
        var customer = response.GetProperty("data").GetProperty("customer");
        return customer.ValueKind == JsonValueKind.Null ? null : customer.Deserialize<Customer>(JsonOptions);
    }

    public async Task<CustomerPage> CustomerPage(string? search = null, int page = 1, int pageSize = 10)
    {
        const string query = """
            query CustomerPage($search: String, $page: Int!, $pageSize: Int!) {
              customerPage(search: $search, page: $page, pageSize: $pageSize) {
                items { id name email status address phone }
                totalCount
                page
                pageSize
                totalPages
              }
            }
            """;
        var response = await PostGraphQlAsync("customers", query, new { search, page, pageSize });
        return response.GetProperty("data").GetProperty("customerPage").Deserialize<CustomerPage>(JsonOptions)!;
    }

    public async Task<MessageSummary> MessageSummary(string? customerId = null)
    {
        var messages = await Messages(customerId);
        return new MessageSummary(messages.Count(message => !message.Read));
    }

    public async Task<IReadOnlyList<Message>> Messages(string? customerId = null)
    {
        var messages = await GetListAsync<Message>("messages", "{ messages { id customerId subject sentAt read } }", "messages");
        return customerId is null ? messages : messages.Where(message => message.CustomerId == customerId).ToArray();
    }
    public async Task<IReadOnlyList<Contract>> Contracts(string? customerId = null)
    {
        var contracts = await GetListAsync<Contract>("contracts", "{ contracts { id customerId name status contractType address } }", "contracts");
        return customerId is null ? contracts : contracts.Where(contract => contract.CustomerId == customerId).ToArray();
    }

    public async Task<IReadOnlyList<ConsumptionReading>> LatestConsumption(string? contractId = null)
    {
        var readings = await GetListAsync<ConsumptionReading>("consumption", "{ latestConsumption { periodId contractId kilowattHours period contractType unit } }", "latestConsumption");
        return contractId is null ? readings : readings.Where(reading => reading.ContractId == contractId).ToArray();
    }

    public async Task<IReadOnlyList<Bill>> OpenBills(string? contractId = null)
    {
        var bills = await GetListAsync<Bill>("bills", "{ openBills { id contractId amount status dueDate } }", "openBills");
        return contractId is null ? bills : bills.Where(bill => bill.ContractId == contractId).ToArray();
    }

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

    private async Task<JsonElement> PostGraphQlAsync(string service, string query, object? variables = null)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, $"http://{service}/graphql");
        request.Content = JsonContent.Create(new { query, variables });

        using var response = await _httpClientFactory.CreateClient().SendAsync(request);
        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        response.EnsureSuccessStatusCode();
        return json;
    }
}

public sealed record GatewayStatus(string Name, string Status);
public sealed record Customer(string Id, string Name, string Email, string Status, string Address, string Phone);
public sealed record CustomerPage(
    IReadOnlyList<Customer> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages);
public sealed record MessageSummary(int UnreadCount);
public sealed record Message(string Id, string CustomerId, string Subject, string SentAt, bool Read);
public sealed record Contract(string Id, string CustomerId, string Name, string Status, string ContractType = "ELECTRICITY", string Address = "");
public sealed record ConsumptionReading(
    string PeriodId,
    string ContractId,
    double KilowattHours,
    string Period,
    string ContractType = "ELECTRICITY",
    string Unit = "kWh");
public sealed record Bill(string Id, string ContractId, decimal Amount, string Status, string DueDate);
