using Microsoft.AspNetCore.Mvc;
using SistemaInventario.API.DTOs;
using SistemaInventario.API.Interfaces;

namespace SistemaInventario.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(IAuthService authService, ILogger<AuthController> logger)
        {
            _authService = authService;
            _logger = logger;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto loginRequest)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var result = await _authService.LoginAsync(loginRequest);
                if (result == null)
                {
                    return Unauthorized(new { message = "Credenciales inválidas o cuenta bloqueada" });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error en el login");
                return StatusCode(500, new { message = "Error interno del servidor" });
            }
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDto registerRequest)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var result = await _authService.RegisterAsync(registerRequest);
                if (result == null)
                {
                    return BadRequest(new { message = "El email ya está registrado" });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error en el registro");
                return StatusCode(500, new { message = "Error interno del servidor" });
            }
        }

        [HttpPost("recover-password")]
        public async Task<IActionResult> RecoverPassword([FromBody] RecoveryRequestDto recoveryRequest)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var result = await _authService.RecoverPasswordAsync(recoveryRequest);
                if (!result)
                {
                    return BadRequest(new { message = "Email no encontrado" });
                }

                return Ok(new { message = "Enlace de recuperación enviado al email" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error en la recuperación de contraseña");
                return StatusCode(500, new { message = "Error interno del servidor" });
            }
        }
    }
}
