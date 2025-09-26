using Microsoft.EntityFrameworkCore;
using SistemaInventario.API.Models;

namespace SistemaInventario.API.Data
{
    public class SistemaInventarioDbContext : DbContext
    {
        public SistemaInventarioDbContext(DbContextOptions<SistemaInventarioDbContext> options) : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Producto> Productos { get; set; }
        public DbSet<Cliente> Clientes { get; set; }
        public DbSet<Pedido> Pedidos { get; set; }
        public DbSet<DetallePedido> DetallesPedido { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuraciones adicionales
            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.HasIndex(e => e.Email).IsUnique();
            });

            modelBuilder.Entity<Cliente>(entity =>
            {
                entity.HasIndex(e => e.RUC).IsUnique();
            });

            modelBuilder.Entity<Producto>(entity =>
            {
                entity.Property(e => e.Precio).HasPrecision(18, 2);
            });

            modelBuilder.Entity<Pedido>(entity =>
            {
                entity.Property(e => e.Subtotal).HasPrecision(18, 2);
                entity.Property(e => e.Impuesto).HasPrecision(18, 2);
                entity.Property(e => e.Total).HasPrecision(18, 2);
                entity.Property(e => e.PorcentajeImpuesto).HasPrecision(5, 2);
                
                entity.HasIndex(e => e.NumeroFactura).IsUnique();
            });

            modelBuilder.Entity<DetallePedido>(entity =>
            {
                entity.Property(e => e.PrecioUnitario).HasPrecision(18, 2);
                entity.Property(e => e.Subtotal).HasPrecision(18, 2);

                // Configurar relaciones
                entity.HasOne(d => d.Pedido)
                    .WithMany(p => p.DetallesPedido)
                    .HasForeignKey(d => d.PedidoId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(d => d.Producto)
                    .WithMany(p => p.DetallesPedido)
                    .HasForeignKey(d => d.ProductoId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configurar relación Cliente-Pedido
            modelBuilder.Entity<Pedido>(entity =>
            {
                entity.HasOne(p => p.Cliente)
                    .WithMany(c => c.Pedidos)
                    .HasForeignKey(p => p.ClienteId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
