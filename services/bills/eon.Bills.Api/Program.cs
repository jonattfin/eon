using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddDbContext<eon.Bills.Api.Data.BillDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("billsdb")));
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Bills.Api.GraphQL.Query>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<eon.Bills.Api.Data.BillDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
