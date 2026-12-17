var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddSingleton<eon.Messages.Api.Data.InMemoryMessageProvider>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Messages.Api.GraphQL.Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
