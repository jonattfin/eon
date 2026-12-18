var builder = DistributedApplication.CreateBuilder(args);

var customers = builder.AddDotnetProject("customers", "../services/customers/eon.Customers.Api/eon.Customers.Api.csproj")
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
    .WithReference(customers)
    .WithReference(messages)
    .WithReference(contracts)
    .WithReference(consumption)
    .WithReference(bills)
    .WaitFor(customers)
    .WaitFor(messages)
    .WaitFor(contracts)
    .WaitFor(consumption)
    .WaitFor(bills)
    .WithHttpHealthCheck("/health")
    .WithExternalHttpEndpoints();

var customersFrontend = builder.AddViteApp("customers-frontend", "../frontends/customers")
    .WithHttpEndpoint(port: 31981)
    .WithReference(customers)
    .WithReference(gateway)
    .WaitFor(customers);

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
    .WaitFor(customersFrontend)
    .WaitFor(messagesFrontend)
    .WaitFor(contractsFrontend)
    .WaitFor(consumptionFrontend)
    .WaitFor(billsFrontend)
    .WithExternalHttpEndpoints();

builder.Build().Run();
