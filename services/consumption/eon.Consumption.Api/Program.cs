using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddDbContext<eon.Consumption.Api.Data.ConsumptionDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("consumptiondb")));
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Consumption.Api.GraphQL.Query>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<eon.Consumption.Api.Data.ConsumptionDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
