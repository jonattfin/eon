using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddDbContext<eon.Contracts.Api.Data.ContractDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("contractsdb")));
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Contracts.Api.GraphQL.Query>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<eon.Contracts.Api.Data.ContractDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
