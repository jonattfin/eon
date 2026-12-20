using Microsoft.EntityFrameworkCore;

namespace eon.Contracts.Api.Data;

public sealed class ContractDbContext(DbContextOptions<ContractDbContext> options) : DbContext(options)
{
    public DbSet<ContractEntity> Contracts => Set<ContractEntity>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var contract = modelBuilder.Entity<ContractEntity>();
        contract.ToTable("contracts");
        contract.HasKey(x => x.Id);
        contract.Property(x => x.Id).HasMaxLength(64);
        contract.Property(x => x.CustomerId).HasMaxLength(64).IsRequired();
        contract.Property(x => x.Name).HasMaxLength(200).IsRequired();
        contract.Property(x => x.Status).HasMaxLength(32).IsRequired();
        contract.Property(x => x.ContractType).HasMaxLength(32).IsRequired();
        contract.Property(x => x.Address).HasMaxLength(500).IsRequired();
        contract.HasIndex(x => x.CustomerId);
        contract.HasIndex(x => x.Status);
    }
}
public sealed class ContractEntity
{
    public string Id { get; set; } = "";
    public string CustomerId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Status { get; set; } = "";
    public string ContractType { get; set; } = "";
    public string Address { get; set; } = "";
}
