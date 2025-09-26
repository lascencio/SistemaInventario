using System.ComponentModel.DataAnnotations;

namespace SistemaInventario.API.DTOs
{
    public class ClienteDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string RUC { get; set; } = string.Empty;
        public string? Direccion { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }
    }

    public class CreateClienteDto
    {
        [Required]
        [StringLength(100)]
        public string Nombre { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string RUC { get; set; } = string.Empty;

        [StringLength(200)]
        public string? Direccion { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        [StringLength(100)]
        [EmailAddress]
        public string? Email { get; set; }
    }

    public class UpdateClienteDto
    {
        [Required]
        [StringLength(100)]
        public string Nombre { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string RUC { get; set; } = string.Empty;

        [StringLength(200)]
        public string? Direccion { get; set; }

        [StringLength(20)]
        public string? Telefono { get; set; }

        [StringLength(100)]
        [EmailAddress]
        public string? Email { get; set; }
    }

    public class PedidoDto
    {
        public int Id { get; set; }
        public string NumeroFactura { get; set; } = string.Empty;
        public int ClienteId { get; set; }
        public ClienteDto? Cliente { get; set; }
        public DateTime FechaPedido { get; set; }
        public decimal Subtotal { get; set; }
        public decimal Impuesto { get; set; }
        public decimal Total { get; set; }
        public string TipoImpuesto { get; set; } = string.Empty;
        public decimal PorcentajeImpuesto { get; set; }
        public List<DetallePedidoDto> DetallesPedido { get; set; } = new();
    }

    public class CreatePedidoDto
    {
        [Required]
        public int ClienteId { get; set; }

        [Required]
        public DateTime FechaPedido { get; set; }

        [Required]
        [StringLength(10)]
        public string TipoImpuesto { get; set; } = "IGV";

        [Required]
        [Range(0, 100)]
        public decimal PorcentajeImpuesto { get; set; } = 18.00m;

        [Required]
        public List<CreateDetallePedidoDto> DetallesPedido { get; set; } = new();
    }

    public class DetallePedidoDto
    {
        public int Id { get; set; }
        public int ProductoId { get; set; }
        public ProductoDto? Producto { get; set; }
        public int Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }
        public decimal Subtotal { get; set; }
    }

    public class CreateDetallePedidoDto
    {
        [Required]
        public int ProductoId { get; set; }

        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "La cantidad debe ser mayor a cero")]
        public int Cantidad { get; set; }
    }

    public class BuscarClienteDto
    {
        public string? Termino { get; set; }
    }
}
