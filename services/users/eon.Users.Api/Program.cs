var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddSingleton<eon.Users.Api.Data.InMemoryUserProvider>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Users.Api.GraphQL.Query>();

var app = builder.Build();

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
