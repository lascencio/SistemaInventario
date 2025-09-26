// Tipos para autenticación
export interface User {
  email: string;
  nombre: string;
  token: string;
  expiration: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  nombre: string;
  expiration: string;
}

// Tipos para productos
export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  cantidadStock: number;
  fechaCreacion: string;
  estaActivo: boolean;
}

export interface CreateProducto {
  nombre: string;
  descripcion?: string;
  precio: number;
  cantidadStock: number;
}

export interface UpdateProducto {
  nombre: string;
  descripcion?: string;
  precio: number;
  cantidadStock: number;
}

export interface InventarioReporte {
  valorTotalInventario: number;
  promedioPrecios: number;
  totalProductos: number;
  productosSinStock: number;
  productosConBajoStock: Producto[];
}

// Tipos para clientes
export interface Cliente {
  id: number;
  nombre: string;
  ruc: string;
  direccion?: string;
  telefono?: string;
  email?: string;
}

export interface CreateCliente {
  nombre: string;
  ruc: string;
  direccion?: string;
  telefono?: string;
  email?: string;
}

export interface UpdateCliente {
  nombre: string;
  ruc: string;
  direccion?: string;
  telefono?: string;
  email?: string;
}

// Tipos para pedidos
export interface DetallePedido {
  id: number;
  productoId: number;
  producto?: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface CreateDetallePedido {
  productoId: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  numeroFactura: string;
  clienteId: number;
  cliente?: Cliente;
  fechaPedido: string;
  subtotal: number;
  impuesto: number;
  total: number;
  tipoImpuesto: string;
  porcentajeImpuesto: number;
  detallesPedido: DetallePedido[];
}

export interface CreatePedido {
  clienteId: number;
  fechaPedido: string;
  tipoImpuesto: string;
  porcentajeImpuesto: number;
  detallesPedido: CreateDetallePedido[];
}

// Tipos para API responses
export interface ApiResponse<T> {
  data?: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
