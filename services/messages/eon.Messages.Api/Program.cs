using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddDbContext<eon.Messages.Api.Data.MessageDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("messagesdb")));
builder.Services
    .AddGraphQLServer()
    .AddQueryType<eon.Messages.Api.GraphQL.Query>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<eon.Messages.Api.Data.MessageDbContext>();
    await db.Database.MigrateAsync();
}

app.MapGraphQL("/graphql");
app.MapDefaultEndpoints();

app.Run();
