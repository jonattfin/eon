var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddSingleton<eon.Contracts.Api.Data.InMemoryContractProvider>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Contracts.Api.GraphQL.Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
