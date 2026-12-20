using Microsoft.EntityFrameworkCore;

namespace eon.Bills.Api.Data;

public sealed class BillDbContext(DbContextOptions<BillDbContext> options) : DbContext(options)
{
    public DbSet<BillEntity> Bills => Set<BillEntity>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var bill = modelBuilder.Entity<BillEntity>();
        bill.ToTable("bills");
        bill.HasKey(x => x.Id);
        bill.Property(x => x.Id).HasMaxLength(64);
        bill.Property(x => x.ContractId).HasMaxLength(64).IsRequired();
        bill.Property(x => x.Amount).HasPrecision(18, 2);
        bill.Property(x => x.Status).HasMaxLength(32).IsRequired();
        bill.Property(x => x.DueDate).HasMaxLength(10).IsRequired();
        bill.HasIndex(x => new { x.ContractId, x.Status, x.DueDate });
    }
}
public sealed class BillEntity
{
    public string Id { get; set; } = "";
    public string ContractId { get; set; } = "";
    public decimal Amount { get; set; }
    public string Status { get; set; } = "";
    public string DueDate { get; set; } = "";
}
