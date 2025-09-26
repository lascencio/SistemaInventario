import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { pedidoService } from '../services/api';
import { Pedido } from '../types';
import Layout from '../components/Layout';

const Pedidos: React.FC = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPedidos();
  }, []);

  const fetchPedidos = async () => {
    try {
      setLoading(true);
      const data = await pedidoService.getAll();
      setPedidos(data);
    } catch (err: any) {
      setError('Error al cargar los pedidos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, numeroFactura: string) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar la factura ${numeroFactura}?`)) {
      return;
    }

    try {
      await pedidoService.delete(id);
      await fetchPedidos(); // Recargar la lista
    } catch (err: any) {
      setError('Error al eliminar el pedido');
      console.error('Error:', err);
    }
  };

  const handleDownloadPdf = async (id: number, numeroFactura: string) => {
    try {
      const pdfBlob = await pedidoService.downloadPdf(id);
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Factura_${numeroFactura}.pdf`;
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err: any) {
      setError('Error al descargar el PDF');
      console.error('Error:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading && pedidos.length === 0) {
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
                Pedidos y Facturación
              </h1>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
                Gestiona los pedidos y genera facturas
              </p>
            </div>
            <Link
              to="/pedidos/nuevo"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.75rem 1.5rem',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                textDecoration: 'none',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            >
              Nueva Factura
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

        {/* Pedidos Table */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '1.5rem' }}>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  border: '4px solid #f3f4f6',
                  borderTop: '4px solid #2563eb',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
              </div>
            ) : pedidos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>No se encontraron pedidos</p>
                <Link
                  to="/pedidos/nuevo"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    marginTop: '1rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    textDecoration: 'none',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                >
                  Crear primera factura
                </Link>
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
                        N° Factura
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Cliente
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Fecha
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'right',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Subtotal
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'right',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        {pedidos[0]?.tipoImpuesto || 'IGV'}
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'right',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        color: '#6b7280',
                        textTransform: 'uppercase'
                      }}>
                        Total
                      </th>
                      <th style={{ 
                        padding: '0.75rem 1.5rem',
                        textAlign: 'center',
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
                    {pedidos.map((pedido) => (
                      <tr key={pedido.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                            {pedido.numeroFactura}
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <div style={{ fontSize: '0.875rem', color: '#111827' }}>
                            {pedido.cliente?.nombre || 'Cliente no encontrado'}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                            RUC: {pedido.cliente?.ruc || 'N/A'}
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                          {formatDate(pedido.fechaPedido)}
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#111827', textAlign: 'right' }}>
                          {formatCurrency(pedido.subtotal)}
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#111827', textAlign: 'right' }}>
                          {formatCurrency(pedido.impuesto)}
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                            ({pedido.porcentajeImpuesto}%)
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: '600', color: '#111827', textAlign: 'right' }}>
                          {formatCurrency(pedido.total)}
                        </td>
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <Link
                              to={`/pedidos/${pedido.id}`}
                              style={{
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#22c55e',
                                color: 'white',
                                borderRadius: '0.375rem',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                textDecoration: 'none',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#16a34a'}
                              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#22c55e'}
                            >
                              Ver
                            </Link>
                            <button
                              onClick={() => handleDownloadPdf(pedido.id, pedido.numeroFactura)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#8b5cf6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.375rem',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
                              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#8b5cf6'}
                            >
                              PDF
                            </button>
                            <button
                              onClick={() => handleDelete(pedido.id, pedido.numeroFactura)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                backgroundColor: '#dc2626',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.375rem',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                            >
                              Eliminar
                            </button>
                          </div>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', textAlign: 'center' }}>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                {pedidos.length}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                Total Facturas
              </p>
            </div>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                {formatCurrency(pedidos.reduce((sum, p) => sum + p.total, 0))}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                Ventas Totales
              </p>
            </div>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                {formatCurrency(pedidos.reduce((sum, p) => sum + p.impuesto, 0))}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                Impuestos Cobrados
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Pedidos;
