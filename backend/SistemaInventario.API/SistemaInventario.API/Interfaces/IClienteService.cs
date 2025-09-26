using SistemaInventario.API.DTOs;

namespace SistemaInventario.API.Interfaces
{
    public interface IClienteService
    {
        Task<IEnumerable<ClienteDto>> BuscarClientesAsync(string termino);
        Task<ClienteDto> CreateClienteAsync(CreateClienteDto createClienteDto);
        Task<IEnumerable<ClienteDto>> GetAllClientesAsync();
        Task<ClienteDto?> GetClienteByIdAsync(int id);
        Task<ClienteDto?> UpdateClienteAsync(int id, UpdateClienteDto updateClienteDto);
        Task<bool> DeleteClienteAsync(int id);
    }
}
