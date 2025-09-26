using Microsoft.EntityFrameworkCore;
using SistemaInventario.API.Data;
using SistemaInventario.API.DTOs;
using SistemaInventario.API.Interfaces;
using SistemaInventario.API.Models;

namespace SistemaInventario.API.Services
{
    public class ProductoService : IProductoService
    {
        private readonly SistemaInventarioDbContext _context;
        private readonly ILogger<ProductoService> _logger;

        public ProductoService(SistemaInventarioDbContext context, ILogger<ProductoService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<ProductoDto>> GetAllProductosAsync()
        {
            try
            {
                var productos = await _context.Productos
                    .Where(p => p.EstaActivo)
                    .Select(p => new ProductoDto
                    {
                        Id = p.Id,
                        Nombre = p.Nombre,
                        Descripcion = p.Descripcion,
                        Precio = p.Precio,
                        CantidadStock = p.CantidadStock,
                        FechaCreacion = p.FechaCreacion,
                        EstaActivo = p.EstaActivo
                    })
                    .ToListAsync();

                return productos;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener todos los productos");
                throw;
            }
        }

        public async Task<ProductoDto?> GetProductoByIdAsync(int id)
        {
            try
            {
                var producto = await _context.Productos
                    .Where(p => p.Id == id && p.EstaActivo)
                    .Select(p => new ProductoDto
                    {
                        Id = p.Id,
                        Nombre = p.Nombre,
                        Descripcion = p.Descripcion,
                        Precio = p.Precio,
                        CantidadStock = p.CantidadStock,
                        FechaCreacion = p.FechaCreacion,
                        EstaActivo = p.EstaActivo
                    })
                    .FirstOrDefaultAsync();

                return producto;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener el producto con ID: {ProductoId}", id);
                throw;
            }
        }

        public async Task<ProductoDto> CreateProductoAsync(CreateProductoDto createProductoDto)
        {
            try
            {
                var producto = new Producto
                {
                    Nombre = createProductoDto.Nombre,
                    Descripcion = createProductoDto.Descripcion,
                    Precio = createProductoDto.Precio,
                    CantidadStock = createProductoDto.CantidadStock,
                    FechaCreacion = DateTime.UtcNow,
                    EstaActivo = true
                };

                _context.Productos.Add(producto);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Producto creado exitosamente: {ProductoNombre}", producto.Nombre);

                return new ProductoDto
                {
                    Id = producto.Id,
                    Nombre = producto.Nombre,
                    Descripcion = producto.Descripcion,
                    Precio = producto.Precio,
                    CantidadStock = producto.CantidadStock,
                    FechaCreacion = producto.FechaCreacion,
                    EstaActivo = producto.EstaActivo
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al crear el producto: {ProductoNombre}", createProductoDto.Nombre);
                throw;
            }
        }

        public async Task<ProductoDto?> UpdateProductoAsync(int id, UpdateProductoDto updateProductoDto)
        {
            try
            {
                var producto = await _context.Productos
                    .FirstOrDefaultAsync(p => p.Id == id && p.EstaActivo);

                if (producto == null)
                {
                    return null;
                }

                producto.Nombre = updateProductoDto.Nombre;
                producto.Descripcion = updateProductoDto.Descripcion;
                producto.Precio = updateProductoDto.Precio;
                producto.CantidadStock = updateProductoDto.CantidadStock;

                await _context.SaveChangesAsync();

                _logger.LogInformation("Producto actualizado exitosamente: {ProductoId}", id);

                return new ProductoDto
                {
                    Id = producto.Id,
                    Nombre = producto.Nombre,
                    Descripcion = producto.Descripcion,
                    Precio = producto.Precio,
                    CantidadStock = producto.CantidadStock,
                    FechaCreacion = producto.FechaCreacion,
                    EstaActivo = producto.EstaActivo
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar el producto: {ProductoId}", id);
                throw;
            }
        }

        public async Task<bool> DeleteProductoAsync(int id)
        {
            try
            {
                var producto = await _context.Productos
                    .FirstOrDefaultAsync(p => p.Id == id && p.EstaActivo);

                if (producto == null)
                {
                    return false;
                }

                // Soft delete
                producto.EstaActivo = false;
                await _context.SaveChangesAsync();

                _logger.LogInformation("Producto eliminado (soft delete): {ProductoId}", id);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar el producto: {ProductoId}", id);
                throw;
            }
        }

        public async Task<InventarioReporteDto> GetInventarioReporteAsync()
        {
            try
            {
                var productos = await _context.Productos
                    .Where(p => p.EstaActivo)
                    .ToListAsync();

                var valorTotalInventario = productos.Sum(p => p.Precio * p.CantidadStock);
                var promedioPrecios = productos.Any() ? productos.Average(p => p.Precio) : 0;
                var totalProductos = productos.Count;
                var productosSinStock = productos.Count(p => p.CantidadStock == 0);
                var productosConBajoStock = productos
                    .Where(p => p.CantidadStock > 0 && p.CantidadStock <= 10)
                    .Select(p => new ProductoDto
                    {
                        Id = p.Id,
                        Nombre = p.Nombre,
                        Descripcion = p.Descripcion,
                        Precio = p.Precio,
                        CantidadStock = p.CantidadStock,
                        FechaCreacion = p.FechaCreacion,
                        EstaActivo = p.EstaActivo
                    })
                    .ToList();

                return new InventarioReporteDto
                {
                    ValorTotalInventario = valorTotalInventario,
                    PromedioPrecios = promedioPrecios,
                    TotalProductos = totalProductos,
                    ProductosSinStock = productosSinStock,
                    ProductosConBajoStock = productosConBajoStock
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al generar el reporte de inventario");
                throw;
            }
        }

        public async Task<bool> ValidarStockDisponibleAsync(int productoId, int cantidadRequerida)
        {
            try
            {
                var producto = await _context.Productos
                    .FirstOrDefaultAsync(p => p.Id == productoId && p.EstaActivo);

                return producto != null && producto.CantidadStock >= cantidadRequerida;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al validar stock para producto: {ProductoId}", productoId);
                throw;
            }
        }

        public async Task<bool> ActualizarStockAsync(int productoId, int cantidad)
        {
            try
            {
                var producto = await _context.Productos
                    .FirstOrDefaultAsync(p => p.Id == productoId && p.EstaActivo);

                if (producto == null || producto.CantidadStock < cantidad)
                {
                    return false;
                }

                producto.CantidadStock -= cantidad;
                await _context.SaveChangesAsync();

                _logger.LogInformation("Stock actualizado para producto {ProductoId}: -{Cantidad}", productoId, cantidad);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar stock para producto: {ProductoId}", productoId);
                throw;
            }
        }
    }
}
