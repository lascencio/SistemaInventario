# Frontend - Sistema de Inventario

## 🎨 Arquitectura del Frontend

### Estructura del Proyecto

```
sistema-inventario/
├── src/
│   ├── components/           # Componentes reutilizables
│   │   ├── Layout.tsx        # Layout principal con navegación
│   │   └── ProtectedRoute.tsx # Componente para rutas protegidas
│   ├── pages/               # Páginas de la aplicación
│   │   ├── Login.tsx        # Página de inicio de sesión
│   │   ├── Register.tsx     # Página de registro
│   │   ├── Dashboard.tsx    # Panel principal
│   │   ├── Productos.tsx    # Lista de productos
│   │   ├── ProductoForm.tsx # Formulario de productos
│   │   └── Clientes.tsx     # Gestión de clientes
│   ├── services/            # Servicios de API
│   │   └── api.ts           # Cliente HTTP y servicios
│   ├── context/             # Context API para estado global
│   │   └── AuthContext.tsx  # Contexto de autenticación
│   ├── types/               # Definiciones de tipos TypeScript
│   │   └── index.ts         # Tipos principales
│   └── utils/               # Utilidades
├── public/                  # Archivos públicos
└── package.json            # Dependencias y scripts
```

## 🛠️ Tecnologías y Librerías

### Core Technologies
- **React 19**: Biblioteca principal de UI
- **TypeScript**: Tipado estático
- **React Router DOM**: Enrutamiento SPA
- **Axios**: Cliente HTTP

### Styling
- **Tailwind CSS**: Framework de utilidades CSS
- **CSS Modules**: Estilos componente-específicos

### Estado y Datos
- **React Context API**: Manejo de estado global
- **React Hooks**: useState, useEffect, useContext

## 🏗️ Patrones de Diseño Implementados

### 1. Component Pattern
```tsx
interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header, Navigation, Content */}
    </div>
  );
};
```

### 2. Context Pattern para Estado Global
```tsx
interface AuthContextType {
  user: User | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
```

### 3. Service Pattern para API
```tsx
export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  // ... más métodos
};
```

### 4. Protected Routes Pattern
```tsx
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};
```

### 5. Custom Hooks Pattern
```tsx
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
```

## 🔐 Autenticación y Seguridad

### JWT Token Management
```tsx
// Interceptor para agregar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar expiración
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Validación de Formularios
```tsx
const [formData, setFormData] = useState<RegisterRequest>({
  nombre: '',
  email: '',
  password: '',
});

// Validación de contraseña
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
if (!passwordRegex.test(password)) {
  setError('La contraseña debe tener al menos 8 caracteres...');
  return;
}
```

## 📱 Diseño Responsivo

### Tailwind CSS Classes
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Responsive grid */}
</div>

<div className="hidden md:flex space-x-8">
  {/* Desktop navigation */}
</div>

<div className="md:hidden">
  {/* Mobile navigation */}
</div>
```

### Mobile-First Approach
- Diseño base para móviles
- Breakpoints progresivos: `sm:`, `md:`, `lg:`, `xl:`
- Navegación adaptativa

## 🎯 Funcionalidades Principales

### 1. Sistema de Autenticación
```tsx
const AuthProvider: React.FC = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  
  const login = async (credentials: LoginRequest) => {
    const response = await authService.login(credentials);
    setUser(response);
    localStorage.setItem('token', response.token);
  };
  
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 2. Dashboard con Métricas
```tsx
const Dashboard: React.FC = () => {
  const [reporte, setReporte] = useState<InventarioReporte | null>(null);
  
  useEffect(() => {
    const fetchData = async () => {
      const reporteData = await productService.getReporte();
      setReporte(reporteData);
    };
    fetchData();
  }, []);
  
  return (
    <Layout>
      {/* Tarjetas de métricas */}
      {/* Productos con bajo stock */}
      {/* Pedidos recientes */}
    </Layout>
  );
};
```

### 3. CRUD de Productos
```tsx
const Productos: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  
  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro?')) {
      await productService.delete(id);
      await fetchProductos(); // Recargar lista
    }
  };
  
  return (
    <Layout>
      {/* Tabla de productos */}
      {/* Funciones CRUD */}
    </Layout>
  );
};
```

### 4. Formularios Dinámicos
```tsx
const ProductoForm: React.FC = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isEdit) {
      await productService.update(parseInt(id!), formData);
    } else {
      await productService.create(formData);
    }
    
    navigate('/productos');
  };
  
  return (
    <Layout>
      <form onSubmit={handleSubmit}>
        {/* Campos del formulario */}
      </form>
    </Layout>
  );
};
```

## 🎨 Componentes de UI

### Loading States
```tsx
if (loading) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
    </div>
  );
}
```

### Error Handling
```tsx
{error && (
  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
    {error}
  </div>
)}
```

### Status Badges
```tsx
<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
  producto.cantidadStock === 0
    ? 'bg-red-100 text-red-800'
    : producto.cantidadStock <= 10
    ? 'bg-yellow-100 text-yellow-800'
    : 'bg-green-100 text-green-800'
}`}>
  {producto.cantidadStock}
</span>
```

## 🔄 Manejo de Estado

### Context API Implementation
```tsx
// AuthContext.tsx
const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Verificar token al iniciar
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      if (new Date(userData.expiration) > new Date()) {
        setUser(userData);
      }
    }
    setLoading(false);
  }, []);
  
  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Local State Management
```tsx
// Estado local para formularios
const [formData, setFormData] = useState<CreateProducto>({
  nombre: '',
  precio: 0,
  cantidadStock: 0,
});

// Estado para listas
const [productos, setProductos] = useState<Producto[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
```

## 🌐 Comunicación con API

### Axios Configuration
```tsx
const API_BASE_URL = 'https://localhost:7024/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Service Layer
```tsx
export const productService = {
  getAll: async (): Promise<Producto[]> => {
    const response = await api.get('/productos');
    return response.data;
  },
  
  create: async (producto: CreateProducto): Promise<Producto> => {
    const response = await api.post('/productos', producto);
    return response.data;
  },
  
  // ... más métodos
};
```

## 🎭 TypeScript Integration

### Type Definitions
```tsx
// types/index.ts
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
```

### Component Props Typing
```tsx
interface LayoutProps {
  children: React.ReactNode;
}

interface ProductoFormProps {
  initialData?: Producto;
  onSubmit: (data: CreateProducto) => Promise<void>;
}
```

## 🚀 Performance Optimizations

### React.memo for Expensive Components
```tsx
const ProductoCard = React.memo<ProductoCardProps>(({ producto, onDelete }) => {
  return (
    <div className="product-card">
      {/* Contenido del producto */}
    </div>
  );
});
```

### useCallback for Event Handlers
```tsx
const handleDelete = useCallback(async (id: number) => {
  if (window.confirm('¿Estás seguro?')) {
    await productService.delete(id);
    await fetchProductos();
  }
}, [fetchProductos]);
```

### useMemo for Computed Values
```tsx
const filteredProductos = useMemo(() => {
  return productos.filter(producto =>
    producto.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );
}, [productos, searchTerm]);
```

## 🧪 Testing Considerations

### Component Testing Structure
```tsx
// __tests__/Login.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import Login from '../pages/Login';

describe('Login Component', () => {
  test('renders login form', () => {
    render(<Login />);
    expect(screen.getByPlaceholderText('Correo electrónico')).toBeInTheDocument();
  });
  
  test('validates required fields', () => {
    // Test de validación
  });
});
```

## 📱 Responsive Design Patterns

### Navigation
```tsx
// Desktop navigation
<nav className="hidden md:flex space-x-8">
  <Link to="/productos">Productos</Link>
  <Link to="/clientes">Clientes</Link>
</nav>

// Mobile navigation
<div className="md:hidden">
  <div className="px-2 pt-2 pb-3 space-y-1">
    <Link to="/productos" className="block px-3 py-2">Productos</Link>
  </div>
</div>
```

### Grid Layouts
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Responsive grid items */}
</div>
```

## 🔧 Development Setup

### Package.json Scripts
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}
```

### Environment Configuration
```bash
# .env.local
REACT_APP_API_BASE_URL=https://localhost:7024/api
REACT_APP_ENVIRONMENT=development
```

## 🚀 Build y Deploy

### Production Build
```bash
npm run build
```

### Optimizaciones de Build
- **Code Splitting**: Automático con React
- **Tree Shaking**: Eliminación de código no usado
- **Minification**: Compresión de archivos
- **Asset Optimization**: Optimización de imágenes

### Deploy Considerations
```tsx
// Configuración para diferentes entornos
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://api.production.com';
```

## 📋 Best Practices Implementadas

### Code Organization
- Separación clara entre componentes, páginas y servicios
- Tipos TypeScript centralizados
- Hooks personalizados para lógica reutilizable

### Error Handling
- Try-catch en servicios async
- Estados de error en componentes
- Feedback visual para usuarios

### Performance
- Lazy loading de rutas
- Memoización de componentes costosos
- Optimización de re-renders

### Accessibility
- Semantic HTML
- ARIA labels donde necesario
- Keyboard navigation support

---

Este frontend implementa una arquitectura moderna, escalable y mantenible usando las mejores prácticas de React y TypeScript.
