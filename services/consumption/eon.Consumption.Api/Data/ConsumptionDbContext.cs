using Microsoft.EntityFrameworkCore;

namespace eon.Consumption.Api.Data;

public sealed class ConsumptionDbContext(DbContextOptions<ConsumptionDbContext> options) : DbContext(options)
{
    public DbSet<ConsumptionEntity> Readings => Set<ConsumptionEntity>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var reading = modelBuilder.Entity<ConsumptionEntity>();
        reading.ToTable("consumption_readings");
        reading.HasKey(x => x.PeriodId);
        reading.Property(x => x.PeriodId).HasMaxLength(64);
        reading.Property(x => x.ContractId).HasMaxLength(64).IsRequired();
        reading.Property(x => x.Period).HasMaxLength(7).IsRequired();
        reading.Property(x => x.ContractType).HasMaxLength(32).IsRequired();
        reading.Property(x => x.Unit).HasMaxLength(16).IsRequired();
        reading.HasIndex(x => new { x.ContractId, x.Period });
    }
}
public sealed class ConsumptionEntity
{
    public string PeriodId { get; set; } = "";
    public string ContractId { get; set; } = "";
    public double KilowattHours { get; set; }
    public string Period { get; set; } = "";
    public string ContractType { get; set; } = "";
    public string Unit { get; set; } = "";
}
