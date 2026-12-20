var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithDataVolume("eon-postgres-data");

var customersDb = postgres.AddDatabase("customersdb");
var messagesDb = postgres.AddDatabase("messagesdb");
var contractsDb = postgres.AddDatabase("contractsdb");
var consumptionDb = postgres.AddDatabase("consumptiondb");
var billsDb = postgres.AddDatabase("billsdb");

var customers = builder.AddDotnetProject("customers", "../services/customers/eon.Customers.Api/eon.Customers.Api.csproj")
    .WithReference(customersDb)
    .WaitFor(customersDb)
    .WithEnvironment("EON_SEED_CUSTOMERS", "true")
    .WithEnvironment("EON_CUSTOMER_COUNT", "100000")
    .WithHttpHealthCheck("/health");

var messages = builder.AddDotnetProject("messages", "../services/messages/eon.Messages.Api/eon.Messages.Api.csproj")
    .WithReference(messagesDb)
    .WaitFor(messagesDb)
    .WithHttpHealthCheck("/health");

var contracts = builder.AddDotnetProject("contracts", "../services/contracts/eon.Contracts.Api/eon.Contracts.Api.csproj")
    .WithReference(contractsDb)
    .WaitFor(contractsDb)
    .WithHttpHealthCheck("/health");

var consumption = builder.AddDotnetProject("consumption", "../services/consumption/eon.Consumption.Api/eon.Consumption.Api.csproj")
    .WithReference(consumptionDb)
    .WaitFor(consumptionDb)
    .WithHttpHealthCheck("/health");

var bills = builder.AddDotnetProject("bills", "../services/bills/eon.Bills.Api/eon.Bills.Api.csproj")
    .WithReference(billsDb)
    .WaitFor(billsDb)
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
