using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddDbContext<eon.Customers.Api.Data.CustomerDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("customersdb")));
builder.Services.AddScoped<eon.Customers.Api.Data.CustomerSeeder>();
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Customers.Api.GraphQL.Query>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<eon.Customers.Api.Data.CustomerDbContext>();
    await db.Database.MigrateAsync();

    if (app.Configuration.GetValue("EON_SEED_CUSTOMERS", false))
    {
        var seeder = scope.ServiceProvider.GetRequiredService<eon.Customers.Api.Data.CustomerSeeder>();
        await seeder.SeedAsync(app.Configuration.GetValue("EON_CUSTOMER_COUNT", 100_000));
    }
}

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
