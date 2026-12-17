var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddSingleton<eon.Consumption.Api.Data.InMemoryConsumptionProvider>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Consumption.Api.GraphQL.Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
