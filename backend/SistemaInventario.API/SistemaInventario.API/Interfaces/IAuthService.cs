using SistemaInventario.API.DTOs;

namespace SistemaInventario.API.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto?> LoginAsync(LoginRequestDto loginRequest);
        Task<AuthResponseDto?> RegisterAsync(RegisterRequestDto registerRequest);
        Task<bool> RecoverPasswordAsync(RecoveryRequestDto recoveryRequest);
        string GenerateJwtToken(string email, string nombre);
    }
}
