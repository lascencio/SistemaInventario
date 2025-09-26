using Microsoft.EntityFrameworkCore;
using SistemaInventario.API.Data;
using SistemaInventario.API.DTOs;
using SistemaInventario.API.Interfaces;
using SistemaInventario.API.Models;

namespace SistemaInventario.API.Services
{
    public class ClienteService : IClienteService
    {
        private readonly SistemaInventarioDbContext _context;
        private readonly ILogger<ClienteService> _logger;

        public ClienteService(SistemaInventarioDbContext context, ILogger<ClienteService> logger)
        {
            _context = context;
            _logger = logger;
        }   
        
        public async Task<IEnumerable<ClienteDto>> BuscarClientesAsync(string termino)
        {
            try
            {
                var clientes = await _context.Clientes
                    .Where(c => c.EstaActivo &&
                               (c.Nombre.Contains(termino) || c.RUC.Contains(termino)))
                    .Select(c => new ClienteDto
                    {
                        Id = c.Id,
                        Nombre = c.Nombre,
                        RUC = c.RUC,
                        Direccion = c.Direccion,
                        Telefono = c.Telefono,
                        Email = c.Email
                    })
                    .ToListAsync();

                return clientes;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al buscar clientes con término: {Termino}", termino);
                throw;
            }
        }

        public async Task<ClienteDto> CreateClienteAsync(CreateClienteDto createClienteDto)
        {
            try
            {
                // Verificar si el RUC ya existe
                var existeCliente = await _context.Clientes
                    .AnyAsync(c => c.RUC == createClienteDto.RUC && c.EstaActivo);

                if (existeCliente)
                {
                    throw new ArgumentException("Ya existe un cliente con este RUC");
                }

                var cliente = new Cliente
                {
                    Nombre = createClienteDto.Nombre,
                    RUC = createClienteDto.RUC,
                    Direccion = createClienteDto.Direccion,
                    Telefono = createClienteDto.Telefono,
                    Email = createClienteDto.Email,
                    FechaCreacion = DateTime.UtcNow,
                    EstaActivo = true
                };

                _context.Clientes.Add(cliente);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Cliente creado exitosamente: {ClienteNombre}", cliente.Nombre);

                return new ClienteDto
                {
                    Id = cliente.Id,
                    Nombre = cliente.Nombre,
                    RUC = cliente.RUC,
                    Direccion = cliente.Direccion,
                    Telefono = cliente.Telefono,
                    Email = cliente.Email
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al crear el cliente: {ClienteNombre}", createClienteDto.Nombre);
                throw;
            }
        }

        public async Task<IEnumerable<ClienteDto>> GetAllClientesAsync()
        {
            try
            {
                var clientes = await _context.Clientes
                    .Where(c => c.EstaActivo)
                    .Select(c => new ClienteDto
                    {
                        Id = c.Id,
                        Nombre = c.Nombre,
                        RUC = c.RUC,
                        Direccion = c.Direccion,
                        Telefono = c.Telefono,
                        Email = c.Email
                    })
                    .ToListAsync();

                return clientes;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener todos los clientes");
                throw;
            }
        }

        public async Task<ClienteDto?> GetClienteByIdAsync(int id)
        {
            try
            {
                var cliente = await _context.Clientes
                    .Where(c => c.Id == id && c.EstaActivo)
                    .FirstOrDefaultAsync();

                if (cliente == null)
                {
                    return null;
                }

                return new ClienteDto
                {
                    Id = cliente.Id,
                    Nombre = cliente.Nombre,
                    RUC = cliente.RUC,
                    Direccion = cliente.Direccion,
                    Telefono = cliente.Telefono,
                    Email = cliente.Email
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener cliente por ID: {ClienteId}", id);
                throw;
            }
        }

        public async Task<ClienteDto?> UpdateClienteAsync(int id, UpdateClienteDto updateClienteDto)
        {
            try
            {
                var cliente = await _context.Clientes
                    .Where(c => c.Id == id && c.EstaActivo)
                    .FirstOrDefaultAsync();

                if (cliente == null)
                {
                    return null;
                }

                // Verificar si el RUC ya existe en otro cliente
                var existeRuc = await _context.Clientes
                    .AnyAsync(c => c.RUC == updateClienteDto.RUC && c.Id != id && c.EstaActivo);

                if (existeRuc)
                {
                    throw new ArgumentException($"Ya existe un cliente con el RUC: {updateClienteDto.RUC}");
                }

                // Actualizar los datos del cliente
                cliente.Nombre = updateClienteDto.Nombre;
                cliente.RUC = updateClienteDto.RUC;
                cliente.Direccion = updateClienteDto.Direccion;
                cliente.Telefono = updateClienteDto.Telefono;
                cliente.Email = updateClienteDto.Email;

                await _context.SaveChangesAsync();

                _logger.LogInformation("Cliente actualizado exitosamente: {ClienteId}", id);

                return new ClienteDto
                {
                    Id = cliente.Id,
                    Nombre = cliente.Nombre,
                    RUC = cliente.RUC,
                    Direccion = cliente.Direccion,
                    Telefono = cliente.Telefono,
                    Email = cliente.Email
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar el cliente: {ClienteId}", id);
                throw;
            }
        }

        public async Task<bool> DeleteClienteAsync(int id)
        {
            try
            {
                var cliente = await _context.Clientes
                    .Where(c => c.Id == id && c.EstaActivo)
                    .FirstOrDefaultAsync();

                if (cliente == null)
                {
                    return false;
                }

                // Verificar si el cliente tiene pedidos asociados
                var tienePedidos = await _context.Pedidos
                    .AnyAsync(p => p.ClienteId == id);

                if (tienePedidos)
                {
                    // Soft delete: marcar como inactivo en lugar de eliminar
                    cliente.EstaActivo = false;
                }
                else
                {
                    // Hard delete: eliminar completamente si no tiene pedidos
                    _context.Clientes.Remove(cliente);
                }

                await _context.SaveChangesAsync();

                _logger.LogInformation("Cliente eliminado/desactivado: {ClienteId}", id);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar el cliente: {ClienteId}", id);
                throw;
            }
        }
    }
}
