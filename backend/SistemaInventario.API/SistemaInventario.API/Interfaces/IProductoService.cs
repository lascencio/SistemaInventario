using SistemaInventario.API.DTOs;

namespace SistemaInventario.API.Interfaces
{
    public interface IProductoService
    {
        Task<IEnumerable<ProductoDto>> GetAllProductosAsync();
        Task<ProductoDto?> GetProductoByIdAsync(int id);
        Task<ProductoDto> CreateProductoAsync(CreateProductoDto createProductoDto);
        Task<ProductoDto?> UpdateProductoAsync(int id, UpdateProductoDto updateProductoDto);
        Task<bool> DeleteProductoAsync(int id);
        Task<InventarioReporteDto> GetInventarioReporteAsync();
        Task<bool> ValidarStockDisponibleAsync(int productoId, int cantidadRequerida);
        Task<bool> ActualizarStockAsync(int productoId, int cantidad);
    }
}
