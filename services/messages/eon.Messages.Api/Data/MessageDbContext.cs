using Microsoft.EntityFrameworkCore;

namespace eon.Messages.Api.Data;

public sealed class MessageDbContext(DbContextOptions<MessageDbContext> options) : DbContext(options)
{
    public DbSet<MessageEntity> Messages => Set<MessageEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var message = modelBuilder.Entity<MessageEntity>();
        message.ToTable("messages");
        message.HasKey(x => x.Id);
        message.Property(x => x.Id).HasMaxLength(64);
        message.Property(x => x.CustomerId).HasMaxLength(64).IsRequired();
        message.Property(x => x.Subject).HasMaxLength(500).IsRequired();
        message.Property(x => x.SentAt).HasMaxLength(64).IsRequired();
        message.HasIndex(x => new { x.CustomerId, x.SentAt });
    }
}

public sealed class MessageEntity
{
    public string Id { get; set; } = "";
    public string CustomerId { get; set; } = "";
    public string Subject { get; set; } = "";
    public string SentAt { get; set; } = "";
    public bool Read { get; set; }
}
