using Microsoft.EntityFrameworkCore;

namespace eon.Customers.Api.Data;

public sealed class CustomerDbContext(DbContextOptions<CustomerDbContext> options) : DbContext(options)
{
    public DbSet<CustomerEntity> Customers => Set<CustomerEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var customer = modelBuilder.Entity<CustomerEntity>();
        customer.ToTable("customers");
        customer.HasKey(x => x.Id);
        customer.Property(x => x.Id).HasMaxLength(64);
        customer.Property(x => x.Name).HasMaxLength(200).IsRequired();
        customer.Property(x => x.Email).HasMaxLength(320).IsRequired();
        customer.Property(x => x.Status).HasMaxLength(32).IsRequired();
        customer.Property(x => x.Address).HasMaxLength(500).IsRequired();
        customer.Property(x => x.Phone).HasMaxLength(32).IsRequired();
        customer.Property(x => x.NormalizedName).HasMaxLength(200).IsRequired();
        customer.HasIndex(x => x.Email).IsUnique();
        customer.HasIndex(x => x.Status);
        customer.HasIndex(x => x.NormalizedName);
    }
}

public sealed class CustomerEntity
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Status { get; set; } = "";
    public string Address { get; set; } = "";
    public string Phone { get; set; } = "";
    public string NormalizedName { get; set; } = "";
}
