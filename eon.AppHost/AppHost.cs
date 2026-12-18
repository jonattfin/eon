var builder = DistributedApplication.CreateBuilder(args);

var users = builder.AddDotnetProject("users", "../services/users/eon.Users.Api/eon.Users.Api.csproj")
    .WithHttpHealthCheck("/health");

var messages = builder.AddDotnetProject("messages", "../services/messages/eon.Messages.Api/eon.Messages.Api.csproj")
    .WithHttpHealthCheck("/health");

var contracts = builder.AddDotnetProject("contracts", "../services/contracts/eon.Contracts.Api/eon.Contracts.Api.csproj")
    .WithHttpHealthCheck("/health");

var consumption = builder.AddDotnetProject("consumption", "../services/consumption/eon.Consumption.Api/eon.Consumption.Api.csproj")
    .WithHttpHealthCheck("/health");

var bills = builder.AddDotnetProject("bills", "../services/bills/eon.Bills.Api/eon.Bills.Api.csproj")
    .WithHttpHealthCheck("/health");

var gateway = builder.AddDotnetProject("gateway", "../gateway/eon.Gateway/eon.Gateway.csproj")
    .WithReference(users)
    .WithReference(messages)
    .WithReference(contracts)
    .WithReference(consumption)
    .WithReference(bills)
    .WaitFor(users)
    .WaitFor(messages)
    .WaitFor(contracts)
    .WaitFor(consumption)
    .WaitFor(bills)
    .WithHttpHealthCheck("/health")
    .WithExternalHttpEndpoints();

var usersFrontend = builder.AddViteApp("users-frontend", "../frontends/users")
    .WithHttpEndpoint(port: 31981)
    .WithReference(users)
    .WithReference(gateway)
    .WaitFor(users);

var messagesFrontend = builder.AddViteApp("messages-frontend", "../frontends/messages")
    .WithHttpEndpoint(port: 31982)
    .WithReference(messages)
    .WithReference(gateway)
    .WaitFor(messages);

var contractsFrontend = builder.AddViteApp("contracts-frontend", "../frontends/contracts")
    .WithHttpEndpoint(port: 31983)
    .WithReference(contracts)
    .WithReference(gateway)
    .WaitFor(contracts);

var consumptionFrontend = builder.AddViteApp("consumption-frontend", "../frontends/consumption")
    .WithHttpEndpoint(port: 31984)
    .WithReference(consumption)
    .WithReference(gateway)
    .WaitFor(consumption);

var billsFrontend = builder.AddViteApp("bills-frontend", "../frontends/bills")
    .WithHttpEndpoint(port: 31985)
    .WithReference(bills)
    .WithReference(gateway)
    .WaitFor(bills);

var webfrontend = builder.AddViteApp("webfrontend", "../frontend")
    .WithReference(gateway)
    .WaitFor(gateway)
    .WaitFor(usersFrontend)
    .WaitFor(messagesFrontend)
    .WaitFor(contractsFrontend)
    .WaitFor(consumptionFrontend)
    .WaitFor(billsFrontend)
    .WithExternalHttpEndpoints();

builder.Build().Run();
