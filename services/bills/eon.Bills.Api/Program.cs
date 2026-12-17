var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddSingleton<eon.Bills.Api.Data.InMemoryBillProvider>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Bills.Api.GraphQL.Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
