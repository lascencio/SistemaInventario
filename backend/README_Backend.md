# Backend - Sistema de Inventario

## 🏗️ Arquitectura del Backend

### Estructura del Proyecto

```
SistemaInventario.API/
├── Controllers/              # Controladores de API REST
│   ├── AuthController.cs     # Autenticación y registro
│   ├── ProductosController.cs # CRUD de productos
│   ├── ClientesController.cs # Gestión de clientes
│   └── PedidosController.cs  # Gestión de pedidos/facturas
├── Services/                 # Capa de lógica de negocio
│   ├── AuthService.cs        # Lógica de autenticación
│   ├── ProductoService.cs    # Lógica de productos
│   └── PedidoService.cs      # Lógica de pedidos
├── Data/                     # Contexto de base de datos
│   └── SistemaInventarioDbContext.cs
├── Models/                   # Entidades de dominio
│   ├── Usuario.cs
│   ├── Producto.cs
│   ├── Cliente.cs
│   ├── Pedido.cs
│   └── DetallePedido.cs
├── DTOs/                     # Data Transfer Objects
│   ├── AuthDTOs.cs
│   ├── ProductoDTOs.cs
│   └── PedidoDTOs.cs
├── Interfaces/               # Contratos de servicios
│   ├── IAuthService.cs
│   ├── IProductoService.cs
│   └── IPedidoService.cs
└── Migrations/              # Migraciones de Entity Framework
```

## 🔧 Tecnologías y Patrones

### Framework y Librerías
- **.NET Core 9**: Framework principal
- **Entity Framework Core 9.0.9**: ORM
- **Microsoft.AspNetCore.Authentication.JwtBearer**: Autenticación JWT
- **BCrypt.Net-Next**: Hashing de contraseñas
- **iTextSharp.LGPLv2.Core**: Generación de PDFs

### Patrones de Diseño Implementados

#### 1. Arquitectura Limpia (Clean Architecture)
- **Separation of Concerns**: Cada capa tiene responsabilidades específicas
- **Dependency Inversion**: Las dependencias apuntan hacia abstracciones
- **Controllers → Services → Data**: Flujo unidireccional

#### 2. Service Layer Pattern
```csharp
public interface IProductoService
{
    Task<IEnumerable<ProductoDto>> GetAllProductosAsync();
    Task<ProductoDto> CreateProductoAsync(CreateProductoDto createProductoDto);
    // ... más métodos
}
```

#### 3. Repository Pattern (Implícito con EF Core)
- Entity Framework actúa como Unit of Work y Repository
- DbContext maneja transacciones automáticamente

#### 4. DTO Pattern
```csharp
public class CreateProductoDto
{
    [Required]
    [StringLength(100)]
    public string Nombre { get; set; }
    
    [Range(0.01, double.MaxValue)]
    public decimal Precio { get; set; }
}
```

#### 5. Dependency Injection
```csharp
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProductoService, ProductoService>();
builder.Services.AddScoped<IPedidoService, PedidoService>();
```

## 🔐 Seguridad Implementada

### Autenticación JWT
```csharp
var tokenDescriptor = new SecurityTokenDescriptor
{
    Subject = new ClaimsIdentity(claims),
    Expires = DateTime.UtcNow.AddHours(8),
    SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
};
```

### Hashing de Contraseñas
```csharp
// Al registrar
var passwordHash = BCrypt.Net.BCrypt.HashPassword(password);

// Al verificar
var isValid = BCrypt.Net.BCrypt.Verify(password, storedHash);
```

### Validaciones de Seguridad
- **Bloqueo de cuentas**: 5 intentos fallidos = bloqueo por 30 minutos
- **Validación de contraseñas**: Regex para complejidad
- **Validación de emails**: Únicos en el sistema
- **CORS**: Configurado para frontend específico

## 📊 Base de Datos

### Configuración de Entity Framework

```csharp
public class SistemaInventarioDbContext : DbContext
{
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Índices únicos
        modelBuilder.Entity<Usuario>()
            .HasIndex(e => e.Email).IsUnique();
            
        modelBuilder.Entity<Cliente>()
            .HasIndex(e => e.RUC).IsUnique();
            
        // Relaciones
        modelBuilder.Entity<DetallePedido>()
            .HasOne(d => d.Pedido)
            .WithMany(p => p.DetallesPedido)
            .HasForeignKey(d => d.PedidoId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

### Migraciones
```bash
# Crear migración
dotnet ef migrations add InitialCreate

# Aplicar migración
dotnet ef database update
```

## 🧮 Lógica de Negocio

### Cálculos Matemáticos

#### Valor Total del Inventario
```csharp
var valorTotal = productos.Sum(p => p.Precio * p.CantidadStock);
```

#### Promedio de Precios
```csharp
var promedio = productos.Any() ? productos.Average(p => p.Precio) : 0;
```

#### Cálculo de Impuestos en Pedidos
```csharp
pedido.Subtotal = detalles.Sum(d => d.PrecioUnitario * d.Cantidad);
pedido.Impuesto = pedido.Subtotal * (porcentajeImpuesto / 100);
pedido.Total = pedido.Subtotal + pedido.Impuesto;
```

### Validaciones de Negocio

#### Productos
```csharp
[Range(0.01, double.MaxValue, ErrorMessage = "El precio debe ser mayor a cero")]
public decimal Precio { get; set; }

[Range(0, int.MaxValue, ErrorMessage = "La cantidad no puede ser negativa")]
public int CantidadStock { get; set; }
```

#### Pedidos
- Validar que el cliente existe
- Validar que la fecha no sea futura
- Verificar stock disponible antes de crear
- Actualizar stock automáticamente

## 📄 Generación de PDFs

### Implementación con iTextSharp
```csharp
public async Task<byte[]> GenerarFacturaPdfAsync(int pedidoId)
{
    using var memoryStream = new MemoryStream();
    var document = new Document(PageSize.A4, 50, 50, 25, 25);
    var writer = PdfWriter.GetInstance(document, memoryStream);
    
    document.Open();
    
    // Agregar contenido...
    var title = new Paragraph("FACTURA", titleFont);
    document.Add(title);
    
    // Tabla de productos
    var table = new PdfPTable(4);
    // ... configurar tabla
    
    document.Close();
    return memoryStream.ToArray();
}
```

## 🔄 Manejo de Transacciones

### Transacciones en Pedidos
```csharp
using var transaction = await _context.Database.BeginTransactionAsync();
try
{
    // Crear pedido
    _context.Pedidos.Add(pedido);
    
    // Actualizar stock de productos
    foreach (var detalle in detalles)
    {
        await _productoService.ActualizarStockAsync(detalle.ProductoId, detalle.Cantidad);
    }
    
    await _context.SaveChangesAsync();
    await transaction.CommitAsync();
}
catch
{
    await transaction.RollbackAsync();
    throw;
}
```

## 📝 Logging

### Configuración de Logging
```csharp
private readonly ILogger<AuthService> _logger;

// En métodos
_logger.LogInformation("Usuario registrado exitosamente: {Email}", email);
_logger.LogWarning("Intento de login con email no válido: {Email}", email);
_logger.LogError(ex, "Error durante el login para el usuario: {Email}", email);
```

## 🚀 Configuración de Startup

### Program.cs
```csharp
// Entity Framework
builder.Services.AddDbContext<SistemaInventarioDbContext>(options =>
    options.UseSqlServer(connectionString));

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = true,
            ValidIssuer = "SistemaInventarioAPI"
        };
    });

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
```

## 🧪 Testing y Validación

### Validaciones de Modelo
- **Data Annotations**: Validaciones básicas
- **Custom Validation**: Lógica de negocio específica
- **Service Layer Validation**: Validaciones complejas

### Error Handling
```csharp
try
{
    // Lógica de negocio
}
catch (ArgumentException ex)
{
    return BadRequest(new { message = ex.Message });
}
catch (Exception ex)
{
    _logger.LogError(ex, "Error inesperado");
    return StatusCode(500, new { message = "Error interno del servidor" });
}
```

## 📊 Performance

### Optimizaciones Implementadas
- **Índices de base de datos**: En campos únicos y FK
- **Consultas eficientes**: LINQ optimizado
- **Lazy Loading**: Deshabilitado para control explícito
- **Include**: Para cargar relaciones necesarias

### Consultas Optimizadas
```csharp
var pedidos = await _context.Pedidos
    .Include(p => p.Cliente)
    .Include(p => p.DetallesPedido)
        .ThenInclude(d => d.Producto)
    .ToListAsync();
```

## 🔧 Configuración de Desarrollo

### appsettings.json
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=DESKTOP-K10IS20;Database=SistemaInventario;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "JwtSettings": {
    "Key": "MiClaveSecretaSuperSeguraParaElSistemaDeInventario2024!",
    "Issuer": "SistemaInventarioAPI",
    "Audience": "SistemaInventarioClient"
  }
}
```

### Comandos Útiles
```bash
# Restaurar paquetes
dotnet restore

# Compilar
dotnet build

# Ejecutar
dotnet run

# Crear migración
dotnet ef migrations add MigracionNombre

# Aplicar migración
dotnet ef database update

# Revertir migración
dotnet ef database update MigracionAnterior
```

## 📋 API Documentation

### Swagger/OpenAPI
El proyecto incluye Swagger para documentación automática de la API:
- Disponible en: `https://localhost:7024/swagger`
- Documentación interactiva de todos los endpoints
- Modelos de request/response

## 🚀 Despliegue

### Consideraciones para Producción
1. **Variables de Entorno**: Mover secretos a variables de entorno
2. **Connection Strings**: Usar configuración segura
3. **Logging**: Configurar providers para producción
4. **HTTPS**: Certificados SSL válidos
5. **CORS**: Configurar dominios específicos

### Dockerfile (Ejemplo)
```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["SistemaInventario.API.csproj", "."]
RUN dotnet restore
COPY . .
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SistemaInventario.API.dll"]
```

---

Este backend implementa una arquitectura robusta, segura y escalable siguiendo las mejores prácticas de desarrollo en .NET Core.
