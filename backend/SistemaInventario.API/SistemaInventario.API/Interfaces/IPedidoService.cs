using SistemaInventario.API.DTOs;

namespace SistemaInventario.API.Interfaces
{
    public interface IPedidoService
    {
        Task<IEnumerable<PedidoDto>> GetAllPedidosAsync();
        Task<PedidoDto?> GetPedidoByIdAsync(int id);
        Task<PedidoDto> CreatePedidoAsync(CreatePedidoDto createPedidoDto);
        Task<bool> DeletePedidoAsync(int id);
        Task<byte[]> GenerarFacturaPdfAsync(int pedidoId);
    }
}
