var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddSingleton<eon.Customers.Api.Data.InMemoryCustomerProvider>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Customers.Api.GraphQL.Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
