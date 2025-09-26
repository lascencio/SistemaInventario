using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SistemaInventario.API.Models
{
    public class Pedido
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(20)]
        public string NumeroFactura { get; set; } = string.Empty;

        [Required]
        public int ClienteId { get; set; }

        [Required]
        public DateTime FechaPedido { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Subtotal { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Impuesto { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Total { get; set; }

        [Required]
        [StringLength(10)]
        public string TipoImpuesto { get; set; } = "IGV"; // IGV para Perú, IVA para Ecuador

        [Column(TypeName = "decimal(5,2)")]
        public decimal PorcentajeImpuesto { get; set; } = 18.00m; // 18% IGV por defecto

        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        // Navegación
        [ForeignKey("ClienteId")]
        public virtual Cliente Cliente { get; set; } = null!;
        
        public virtual ICollection<DetallePedido> DetallesPedido { get; set; } = new List<DetallePedido>();
    }
}
