import axios from 'axios';
import { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse,
  Producto,
  CreateProducto,
  UpdateProducto,
  InventarioReporte,
  Cliente,
  CreateCliente,
  UpdateCliente,
  Pedido,
  CreatePedido
} from '../types';

const API_BASE_URL = 'https://localhost:7024/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor para agregar el token a las requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  recoverPassword: async (email: string): Promise<void> => {
    await api.post('/auth/recover-password', { email });
  },
};

// Servicios de productos
export const productService = {
  getAll: async (): Promise<Producto[]> => {
    const response = await api.get('/productos');
    return response.data;
  },

  getById: async (id: number): Promise<Producto> => {
    const response = await api.get(`/productos/${id}`);
    return response.data;
  },

  create: async (producto: CreateProducto): Promise<Producto> => {
    const response = await api.post('/productos', producto);
    return response.data;
  },

  update: async (id: number, producto: UpdateProducto): Promise<Producto> => {
    const response = await api.put(`/productos/${id}`, producto);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/productos/${id}`);
  },

  getReporte: async (): Promise<InventarioReporte> => {
    const response = await api.get('/productos/reporte');
    return response.data;
  },

  validarStock: async (productoId: number, cantidad: number): Promise<{ disponible: boolean }> => {
    const response = await api.get(`/productos/validar-stock/${productoId}/${cantidad}`);
    return response.data;
  },
};

// Servicios de clientes
export const clientService = {
  getAll: async (): Promise<Cliente[]> => {
    const response = await api.get('/clientes');
    return response.data;
  },

  getById: async (id: number): Promise<Cliente> => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
  },

  buscar: async (termino: string): Promise<Cliente[]> => {
    const response = await api.get(`/clientes/buscar?termino=${encodeURIComponent(termino)}`);
    return response.data;
  },

  create: async (cliente: CreateCliente): Promise<Cliente> => {
    const response = await api.post('/clientes', cliente);
    return response.data;
  },

  update: async (id: number, cliente: UpdateCliente): Promise<Cliente> => {
    const response = await api.put(`/clientes/${id}`, cliente);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/clientes/${id}`);
  },
};

// Servicios de pedidos
export const pedidoService = {
  getAll: async (): Promise<Pedido[]> => {
    const response = await api.get('/pedidos');
    return response.data;
  },

  getById: async (id: number): Promise<Pedido> => {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
  },

  create: async (pedido: CreatePedido): Promise<Pedido> => {
    const response = await api.post('/pedidos', pedido);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/pedidos/${id}`);
  },

  downloadPdf: async (id: number): Promise<Blob> => {
    const response = await api.get(`/pedidos/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default api;
