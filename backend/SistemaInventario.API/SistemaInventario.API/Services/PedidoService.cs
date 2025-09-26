
using Microsoft.EntityFrameworkCore;
using SistemaInventario.API.Data;
using SistemaInventario.API.DTOs;
using SistemaInventario.API.Interfaces;
using SistemaInventario.API.Models;
using iTextSharp.text;
using iTextSharp.text.pdf;
using System.Text;

namespace SistemaInventario.API.Services
{
    public class PedidoService : IPedidoService
    {
        private readonly SistemaInventarioDbContext _context;
        private readonly IProductoService _productoService;
        private readonly ILogger<PedidoService> _logger;

        public PedidoService(SistemaInventarioDbContext context, IProductoService productoService, ILogger<PedidoService> logger)
        {
            _context = context;
            _productoService = productoService;
            _logger = logger;
        }

        public async Task<IEnumerable<PedidoDto>> GetAllPedidosAsync()
        {
            try
            {
                var pedidos = await _context.Pedidos
                    .Include(p => p.Cliente)
                    .Include(p => p.DetallesPedido)
                        .ThenInclude(d => d.Producto)
                    .Select(p => new PedidoDto
                    {
                        Id = p.Id,
                        NumeroFactura = p.NumeroFactura,
                        ClienteId = p.ClienteId,
                        Cliente = new ClienteDto
                        {
                            Id = p.Cliente.Id,
                            Nombre = p.Cliente.Nombre,
                            RUC = p.Cliente.RUC,
                            Direccion = p.Cliente.Direccion,
                            Telefono = p.Cliente.Telefono,
                            Email = p.Cliente.Email
                        },
                        FechaPedido = p.FechaPedido,
                        Subtotal = p.Subtotal,
                        Impuesto = p.Impuesto,
                        Total = p.Total,
                        TipoImpuesto = p.TipoImpuesto,
                        PorcentajeImpuesto = p.PorcentajeImpuesto,
                        DetallesPedido = p.DetallesPedido.Select(d => new DetallePedidoDto
                        {
                            Id = d.Id,
                            ProductoId = d.ProductoId,
                            Producto = new ProductoDto
                            {
                                Id = d.Producto.Id,
                                Nombre = d.Producto.Nombre,
                                Precio = d.Producto.Precio
                            },
                            Cantidad = d.Cantidad,
                            PrecioUnitario = d.PrecioUnitario,
                            Subtotal = d.Subtotal
                        }).ToList()
                    })
                    .ToListAsync();

                return pedidos;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener todos los pedidos");
                throw;
            }
        }

        public async Task<PedidoDto?> GetPedidoByIdAsync(int id)
        {
            try
            {
                var pedido = await _context.Pedidos
                    .Include(p => p.Cliente)
                    .Include(p => p.DetallesPedido)
                        .ThenInclude(d => d.Producto)
                    .Where(p => p.Id == id)
                    .Select(p => new PedidoDto
                    {
                        Id = p.Id,
                        NumeroFactura = p.NumeroFactura,
                        ClienteId = p.ClienteId,
                        Cliente = new ClienteDto
                        {
                            Id = p.Cliente.Id,
                            Nombre = p.Cliente.Nombre,
                            RUC = p.Cliente.RUC,
                            Direccion = p.Cliente.Direccion,
                            Telefono = p.Cliente.Telefono,
                            Email = p.Cliente.Email
                        },
                        FechaPedido = p.FechaPedido,
                        Subtotal = p.Subtotal,
                        Impuesto = p.Impuesto,
                        Total = p.Total,
                        TipoImpuesto = p.TipoImpuesto,
                        PorcentajeImpuesto = p.PorcentajeImpuesto,
                        DetallesPedido = p.DetallesPedido.Select(d => new DetallePedidoDto
                        {
                            Id = d.Id,
                            ProductoId = d.ProductoId,
                            Producto = new ProductoDto
                            {
                                Id = d.Producto.Id,
                                Nombre = d.Producto.Nombre,
                                Precio = d.Producto.Precio
                            },
                            Cantidad = d.Cantidad,
                            PrecioUnitario = d.PrecioUnitario,
                            Subtotal = d.Subtotal
                        }).ToList()
                    })
                    .FirstOrDefaultAsync();

                return pedido;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener el pedido con ID: {PedidoId}", id);
                throw;
            }
        }

        public async Task<PedidoDto> CreatePedidoAsync(CreatePedidoDto createPedidoDto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // Validar que el cliente existe
                var cliente = await _context.Clientes.FindAsync(createPedidoDto.ClienteId);
                if (cliente == null)
                {
                    throw new ArgumentException("El cliente especificado no existe");
                }

                // Validar fecha del pedido
                if (createPedidoDto.FechaPedido > DateTime.Now)
                {
                    throw new ArgumentException("La fecha del pedido no puede ser futura");
                }

                // Generar número de factura único
                var numeroFactura = await GenerarNumeroFacturaAsync();

                // Crear el pedido
                var pedido = new Pedido
                {
                    NumeroFactura = numeroFactura,
                    ClienteId = createPedidoDto.ClienteId,
                    FechaPedido = createPedidoDto.FechaPedido,
                    TipoImpuesto = createPedidoDto.TipoImpuesto,
                    PorcentajeImpuesto = createPedidoDto.PorcentajeImpuesto,
                    FechaCreacion = DateTime.UtcNow
                };

                decimal subtotal = 0;

                // Procesar detalles del pedido
                foreach (var detalle in createPedidoDto.DetallesPedido)
                {
                    var producto = await _context.Productos.FindAsync(detalle.ProductoId);
                    if (producto == null)
                    {
                        throw new ArgumentException($"El producto con ID {detalle.ProductoId} no existe");
                    }

                    // Validar stock disponible
                    if (!await _productoService.ValidarStockDisponibleAsync(detalle.ProductoId, detalle.Cantidad))
                    {
                        throw new ArgumentException($"Stock insuficiente para el producto {producto.Nombre}");
                    }

                    var detallePedido = new DetallePedido
                    {
                        ProductoId = detalle.ProductoId,
                        Cantidad = detalle.Cantidad,
                        PrecioUnitario = producto.Precio,
                        Subtotal = producto.Precio * detalle.Cantidad
                    };

                    pedido.DetallesPedido.Add(detallePedido);
                    subtotal += detallePedido.Subtotal;

                    // Actualizar stock
                    await _productoService.ActualizarStockAsync(detalle.ProductoId, detalle.Cantidad);
                }

                // Calcular totales
                pedido.Subtotal = subtotal;
                pedido.Impuesto = subtotal * (createPedidoDto.PorcentajeImpuesto / 100);
                pedido.Total = pedido.Subtotal + pedido.Impuesto;

                _context.Pedidos.Add(pedido);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                _logger.LogInformation("Pedido creado exitosamente: {NumeroFactura}", numeroFactura);

                // Retornar el pedido creado
                return await GetPedidoByIdAsync(pedido.Id) ?? throw new Exception("Error al recuperar el pedido creado");
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                _logger.LogError(ex, "Error al crear el pedido");
                throw;
            }
        }

        public async Task<bool> DeletePedidoAsync(int id)
        {
            try
            {
                var pedido = await _context.Pedidos
                    .Include(p => p.DetallesPedido)
                    .FirstOrDefaultAsync(p => p.Id == id);

                if (pedido == null)
                {
                    return false;
                }

                // Restaurar stock de los productos
                foreach (var detalle in pedido.DetallesPedido)
                {
                    var producto = await _context.Productos.FindAsync(detalle.ProductoId);
                    if (producto != null)
                    {
                        producto.CantidadStock += detalle.Cantidad;
                    }
                }

                _context.Pedidos.Remove(pedido);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Pedido eliminado: {PedidoId}", id);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar el pedido: {PedidoId}", id);
                throw;
            }
        }

        public async Task<byte[]> GenerarFacturaPdfAsync(int pedidoId)
        {
            try
            {
                var pedido = await GetPedidoByIdAsync(pedidoId);
                if (pedido == null)
                {
                    throw new ArgumentException("El pedido no existe");
                }

                using var memoryStream = new MemoryStream();
                var document = new Document(PageSize.A4, 50, 50, 25, 25);
                var writer = PdfWriter.GetInstance(document, memoryStream);

                document.Open();

                // Título
                var titleFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 18, BaseColor.Black);
                var title = new Paragraph("FACTURA", titleFont)
                {
                    Alignment = Element.ALIGN_CENTER,
                    SpacingAfter = 20
                };
                document.Add(title);

                // Información de la factura
                var normalFont = FontFactory.GetFont(FontFactory.HELVETICA, 10, BaseColor.Black);
                var boldFont = FontFactory.GetFont(FontFactory.HELVETICA_BOLD, 10, BaseColor.Black);

                document.Add(new Paragraph($"Número de Factura: {pedido.NumeroFactura}", boldFont));
                document.Add(new Paragraph($"Fecha: {pedido.FechaPedido:dd/MM/yyyy}", normalFont));
                document.Add(new Paragraph(" "));

                // Información del cliente
                document.Add(new Paragraph("DATOS DEL CLIENTE", boldFont));
                document.Add(new Paragraph($"Nombre: {pedido.Cliente?.Nombre}", normalFont));
                document.Add(new Paragraph($"RUC: {pedido.Cliente?.RUC}", normalFont));
                if (!string.IsNullOrEmpty(pedido.Cliente?.Direccion))
                    document.Add(new Paragraph($"Dirección: {pedido.Cliente.Direccion}", normalFont));
                document.Add(new Paragraph(" "));

                // Tabla de productos
                var table = new PdfPTable(4) { WidthPercentage = 100 };
                table.SetWidths(new float[] { 3f, 1f, 2f, 2f });

                // Encabezados
                table.AddCell(new PdfPCell(new Phrase("Producto", boldFont)) { BackgroundColor = BaseColor.LightGray });
                table.AddCell(new PdfPCell(new Phrase("Cant.", boldFont)) { BackgroundColor = BaseColor.LightGray });
                table.AddCell(new PdfPCell(new Phrase("P. Unit.", boldFont)) { BackgroundColor = BaseColor.LightGray });
                table.AddCell(new PdfPCell(new Phrase("Subtotal", boldFont)) { BackgroundColor = BaseColor.LightGray });

                // Detalles
                foreach (var detalle in pedido.DetallesPedido)
                {
                    table.AddCell(new Phrase(detalle.Producto?.Nombre ?? "", normalFont));
                    table.AddCell(new Phrase(detalle.Cantidad.ToString(), normalFont));
                    table.AddCell(new Phrase($"${detalle.PrecioUnitario:F2}", normalFont));
                    table.AddCell(new Phrase($"${detalle.Subtotal:F2}", normalFont));
                }

                document.Add(table);
                document.Add(new Paragraph(" "));

                // Totales
                var totalsTable = new PdfPTable(2) { WidthPercentage = 50, HorizontalAlignment = Element.ALIGN_RIGHT };
                totalsTable.AddCell(new PdfPCell(new Phrase("Subtotal:", boldFont)) { Border = Rectangle.NO_BORDER });
                totalsTable.AddCell(new PdfPCell(new Phrase($"${pedido.Subtotal:F2}", normalFont)) { Border = Rectangle.NO_BORDER });
                totalsTable.AddCell(new PdfPCell(new Phrase($"{pedido.TipoImpuesto} ({pedido.PorcentajeImpuesto}%):", boldFont)) { Border = Rectangle.NO_BORDER });
                totalsTable.AddCell(new PdfPCell(new Phrase($"${pedido.Impuesto:F2}", normalFont)) { Border = Rectangle.NO_BORDER });
                totalsTable.AddCell(new PdfPCell(new Phrase("TOTAL:", boldFont)) { Border = Rectangle.NO_BORDER });
                totalsTable.AddCell(new PdfPCell(new Phrase($"${pedido.Total:F2}", boldFont)) { Border = Rectangle.NO_BORDER });

                document.Add(totalsTable);

                document.Close();
                writer.Close();

                _logger.LogInformation("PDF generado para la factura: {NumeroFactura}", pedido.NumeroFactura);

                return memoryStream.ToArray();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al generar PDF para el pedido: {PedidoId}", pedidoId);
                throw;
            }
        }
        private async Task<string> GenerarNumeroFacturaAsync()
        {
            var ultimoNumero = await _context.Pedidos
                .OrderByDescending(p => p.Id)
                .Select(p => p.NumeroFactura)
                .FirstOrDefaultAsync();

            int numero = 1;
            if (!string.IsNullOrEmpty(ultimoNumero) && ultimoNumero.Length >= 8)
            {
                if (int.TryParse(ultimoNumero.Substring(4), out int ultimoNum))
                {
                    numero = ultimoNum + 1;
                }
            }

            return $"FAC-{numero:D8}";
        }
    }
}
