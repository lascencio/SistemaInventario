import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <header style={{
        backgroundColor: '#2563eb',
        color: 'white',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{
          maxWidth: '80rem',
          margin: '0 auto',
          padding: '0 1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '64px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>
              Sistema de Inventario
            </h1>
          </div>
          
              <nav style={{ display: 'flex', gap: '2rem' }}>
                <Link 
                  to="/dashboard" 
                  style={{ 
                    color: 'white', 
                    textDecoration: 'none',
                    transition: 'color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.color = '#93c5fd'}
                  onMouseOut={(e) => e.currentTarget.style.color = 'white'}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/productos" 
                  style={{ 
                    color: 'white', 
                    textDecoration: 'none',
                    transition: 'color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.color = '#93c5fd'}
                  onMouseOut={(e) => e.currentTarget.style.color = 'white'}
                >
                  Productos
                </Link>
                <Link 
                  to="/clientes" 
                  style={{ 
                    color: 'white', 
                    textDecoration: 'none',
                    transition: 'color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.color = '#93c5fd'}
                  onMouseOut={(e) => e.currentTarget.style.color = 'white'}
                >
                  Clientes
                </Link>
                <Link 
                  to="/pedidos" 
                  style={{ 
                    color: 'white', 
                    textDecoration: 'none',
                    transition: 'color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.color = '#93c5fd'}
                  onMouseOut={(e) => e.currentTarget.style.color = 'white'}
                >
                  Facturación
                </Link>
              </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.875rem' }}>Hola, {user.nombre}</span>
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: '#1d4ed8',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1e40af'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main style={{ 
        maxWidth: '80rem', 
        margin: '0 auto', 
        padding: '1.5rem 1rem'
      }}>
        {children}
      </main>
    </div>
  );
};

export default Layout;
