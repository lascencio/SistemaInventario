import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/api';
import { InventarioReporte } from '../types';
import Layout from '../components/Layout';

const Dashboard: React.FC = () => {
  const [reporte, setReporte] = useState<InventarioReporte | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const reporteData = await productService.getReporte();
        setReporte(reporteData);
      } catch (err: any) {
        setError('Error al cargar los datos del dashboard');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          height: '16rem'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid #f3f4f6',
              borderTop: '4px solid #2563eb',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }}></div>
            <p>Cargando...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #f87171',
            color: '#b91c1c',
            padding: '0.75rem 1rem',
            borderRadius: '0.375rem',
            marginBottom: '1.5rem'
          }}>
            {error}
          </div>
        )}

        {/* Header */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem',
          marginBottom: '1.5rem'
        }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: '0 0 0.25rem 0' }}>
            Dashboard
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
            Resumen general del sistema de inventario
          </p>
        </div>

        {/* Stats Cards */}
        {reporte && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  backgroundColor: '#2563eb',
                  borderRadius: '0.375rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem'
                }}>
                  <span style={{ color: 'white', fontSize: '0.875rem', fontWeight: '500' }}>$</span>
                </div>
                <div>
                  <dt style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                    Valor Total Inventario
                  </dt>
                  <dd style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                    ${reporte.valorTotalInventario.toFixed(2)}
                  </dd>
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  backgroundColor: '#16a34a',
                  borderRadius: '0.375rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem'
                }}>
                  <span style={{ color: 'white', fontSize: '0.875rem', fontWeight: '500' }}>#</span>
                </div>
                <div>
                  <dt style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                    Total Productos
                  </dt>
                  <dd style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                    {reporte.totalProductos}
                  </dd>
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  backgroundColor: '#eab308',
                  borderRadius: '0.375rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem'
                }}>
                  <span style={{ color: 'white', fontSize: '0.875rem', fontWeight: '500' }}>⚠</span>
                </div>
                <div>
                  <dt style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                    Sin Stock
                  </dt>
                  <dd style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                    {reporte.productosSinStock}
                  </dd>
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  backgroundColor: '#7c3aed',
                  borderRadius: '0.375rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem'
                }}>
                  <span style={{ color: 'white', fontSize: '0.875rem', fontWeight: '500' }}>Ø</span>
                </div>
                <div>
                  <dt style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                    Precio Promedio
                  </dt>
                  <dd style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                    ${reporte.promedioPrecios.toFixed(2)}
                  </dd>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: '#111827', marginBottom: '1rem' }}>
            Acciones Rápidas
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <Link
              to="/productos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.5rem 1rem',
                backgroundColor: '#2563eb',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Ver Productos
            </Link>
            <Link
              to="/clientes"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.5rem 1rem',
                backgroundColor: '#16a34a',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Ver Clientes
            </Link>
            <Link
              to="/pedidos/nuevo"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.5rem 1rem',
                backgroundColor: '#8b5cf6',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Nueva Factura
            </Link>
            <Link
              to="/pedidos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.5rem 1rem',
                backgroundColor: '#f59e0b',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Ver Facturas
            </Link>
        </div>
      </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
