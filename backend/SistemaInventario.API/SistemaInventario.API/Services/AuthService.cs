using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BCrypt.Net;
using SistemaInventario.API.Data;
using SistemaInventario.API.DTOs;
using SistemaInventario.API.Interfaces;
using SistemaInventario.API.Models;

namespace SistemaInventario.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly SistemaInventarioDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthService> _logger;

        public AuthService(SistemaInventarioDbContext context, IConfiguration configuration, ILogger<AuthService> logger)
        {
            _context = context;
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<AuthResponseDto?> LoginAsync(LoginRequestDto loginRequest)
        {
            try
            {
                var usuario = await _context.Usuarios
                    .FirstOrDefaultAsync(u => u.Email == loginRequest.Email && u.EstaActivo);

                if (usuario == null)
                {
                    _logger.LogWarning("Intento de login con email no válido: {Email}", loginRequest.Email);
                    return null;
                }

                // Verificar si la cuenta está bloqueada
                if (usuario.FechaBloqueo.HasValue && usuario.FechaBloqueo > DateTime.UtcNow)
                {
                    _logger.LogWarning("Intento de login en cuenta bloqueada: {Email}", loginRequest.Email);
                    return null;
                }

                // Verificar contraseña
                if (!BCrypt.Net.BCrypt.Verify(loginRequest.Password, usuario.PasswordHash))
                {
                    // Incrementar intentos fallidos
                    usuario.IntentosLogin++;
                    if (usuario.IntentosLogin >= 5)
                    {
                        usuario.FechaBloqueo = DateTime.UtcNow.AddMinutes(30); // Bloquear por 30 minutos
                        _logger.LogWarning("Cuenta bloqueada por múltiples intentos fallidos: {Email}", loginRequest.Email);
                    }
                    await _context.SaveChangesAsync();
                    return null;
                }

                // Reset intentos fallidos en login exitoso
                usuario.IntentosLogin = 0;
                usuario.FechaBloqueo = null;
                await _context.SaveChangesAsync();

                var token = GenerateJwtToken(usuario.Email, usuario.Nombre);
                var expiration = DateTime.UtcNow.AddHours(8);

                return new AuthResponseDto
                {
                    Token = token,
                    Email = usuario.Email,
                    Nombre = usuario.Nombre,
                    Expiration = expiration
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error durante el login para el usuario: {Email}", loginRequest.Email);
                return null;
            }
        }

        public async Task<AuthResponseDto?> RegisterAsync(RegisterRequestDto registerRequest)
        {
            try
            {
                // Verificar si el email ya existe
                var existeUsuario = await _context.Usuarios
                    .AnyAsync(u => u.Email == registerRequest.Email);

                if (existeUsuario)
                {
                    _logger.LogWarning("Intento de registro con email existente: {Email}", registerRequest.Email);
                    return null;
                }

                // Crear nuevo usuario
                var usuario = new Usuario
                {
                    Nombre = registerRequest.Nombre,
                    Email = registerRequest.Email,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerRequest.Password),
                    FechaCreacion = DateTime.UtcNow,
                    EstaActivo = true
                };

                _context.Usuarios.Add(usuario);
                await _context.SaveChangesAsync();

                var token = GenerateJwtToken(usuario.Email, usuario.Nombre);
                var expiration = DateTime.UtcNow.AddHours(8);

                _logger.LogInformation("Usuario registrado exitosamente: {Email}", registerRequest.Email);

                return new AuthResponseDto
                {
                    Token = token,
                    Email = usuario.Email,
                    Nombre = usuario.Nombre,
                    Expiration = expiration
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error durante el registro del usuario: {Email}", registerRequest.Email);
                return null;
            }
        }

        public async Task<bool> RecoverPasswordAsync(RecoveryRequestDto recoveryRequest)
        {
            try
            {
                var usuario = await _context.Usuarios
                    .FirstOrDefaultAsync(u => u.Email == recoveryRequest.Email && u.EstaActivo);

                if (usuario == null)
                {
                    _logger.LogWarning("Intento de recuperación con email no válido: {Email}", recoveryRequest.Email);
                    return false;
                }

                // Aquí normalmente enviarías un email con un token de recuperación
                // Por simplicidad, solo registramos el intento
                _logger.LogInformation("Solicitud de recuperación de contraseña para: {Email}", recoveryRequest.Email);
                
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error durante la recuperación de contraseña para: {Email}", recoveryRequest.Email);
                return false;
            }
        }

        public string GenerateJwtToken(string email, string nombre)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var key = Encoding.ASCII.GetBytes(jwtSettings["Key"] ?? "ClaveSecreta25!");
            
            var claims = new[]
            {
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Name, nombre),
                new Claim(JwtRegisteredClaimNames.Sub, email),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddHours(8),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
                Issuer = jwtSettings["Issuer"] ?? "SistemaInventarioAPI",
                Audience = jwtSettings["Audience"] ?? "SistemaInventarioClient"
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);
            
            return tokenHandler.WriteToken(token);
        }
    }
}
