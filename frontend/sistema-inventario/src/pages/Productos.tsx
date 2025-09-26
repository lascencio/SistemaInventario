import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/api';
import { Producto } from '../types';
import Layout from '../components/Layout';

const Productos: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    try {
      setLoading(true);
      const data = await productService.getAll();
      setProductos(data);
    } catch (err: any) {
      setError('Error al cargar los productos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      return;
    }

    try {
      await productService.delete(id);
      await fetchProductos(); // Recargar la lista
    } catch (err: any) {
      alert('Error al eliminar el producto');
      console.error('Error:', err);
    }
  };

  const filteredProductos = productos.filter(producto =>
    producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    producto.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Layout>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          height: '16rem'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f4f6',
            borderTop: '4px solid #2563eb',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: '0 0 0.25rem 0' }}>
                Productos
              </h1>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
                Gestiona el inventario de productos
              </p>
            </div>
            <Link
              to="/productos/nuevo"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.5rem 1rem',
                backgroundColor: '#2563eb',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Nuevo Producto
            </Link>
          </div>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #f87171',
            color: '#b91c1c',
            padding: '0.75rem 1rem',
            borderRadius: '0.375rem'
          }}>
            {error}
          </div>
        )}

        {/* Search */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <div style={{ maxWidth: '28rem' }}>
            <label htmlFor="search" style={{ 
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.25rem'
            }}>
              Buscar productos
            </label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}
              placeholder="Buscar por nombre o descripción..."
            />
          </div>
        </div>

        {/* Products Table */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '1.5rem' }}>
            {filteredProductos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <p style={{ color: '#6b7280' }}>No se encontraron productos</p>
                {searchTerm && (
                  <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    Intenta con otros términos de búsqueda
                  </p>
                )}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ backgroundColor: '#f9fafb' }}>
                    <tr>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Producto
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Precio
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Stock
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Estado
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Fecha Creación
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'right',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody style={{ backgroundColor: 'white' }}>
                    {filteredProductos.map((producto) => (
                      <tr key={producto.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <div>
                            <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                              {producto.nombre}
                            </div>
                            {producto.descripcion && (
                              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                {producto.descripcion.length > 50
                                  ? `${producto.descripcion.substring(0, 50)}...`
                                  : producto.descripcion}
                              </div>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#111827' }}>
                          ${producto.precio.toFixed(2)}
                        </td>
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0.25rem 0.625rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: '500',
                            backgroundColor: producto.cantidadStock === 0
                              ? '#fee2e2'
                              : producto.cantidadStock <= 10
                              ? '#fef3c7'
                              : '#dcfce7',
                            color: producto.cantidadStock === 0
                              ? '#991b1b'
                              : producto.cantidadStock <= 10
                              ? '#92400e'
                              : '#166534'
                          }}>
                            {producto.cantidadStock}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0.25rem 0.625rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: '500',
                            backgroundColor: producto.estaActivo ? '#dcfce7' : '#fee2e2',
                            color: producto.estaActivo ? '#166534' : '#991b1b'
                          }}>
                            {producto.estaActivo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                          {new Date(producto.fechaCreacion).toLocaleDateString()}
                        </td>
                        <td style={{ 
                          padding: '1rem 1.5rem', 
                          textAlign: 'right', 
                          fontSize: '0.875rem',
                          fontWeight: '500'
                        }}>
                          <Link
                            to={`/productos/${producto.id}/editar`}
                            style={{ color: '#2563eb', textDecoration: 'none', marginRight: '0.5rem' }}
                          >
                            Editar
                          </Link>
                          <button
                            onClick={() => handleDelete(producto.id)}
                            style={{ 
                              color: '#dc2626', 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer',
                              fontSize: '0.875rem'
                            }}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem',
            textAlign: 'center'
          }}>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                {filteredProductos.length}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>Total Productos</p>
            </div>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#dc2626', margin: 0 }}>
                {filteredProductos.filter(p => p.cantidadStock === 0).length}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>Sin Stock</p>
            </div>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#eab308', margin: 0 }}>
                {filteredProductos.filter(p => p.cantidadStock > 0 && p.cantidadStock <= 10).length}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>Stock Bajo</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Productos;
