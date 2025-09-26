import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { pedidoService } from '../services/api';
import { Pedido } from '../types';
import Layout from '../components/Layout';

const PedidoDetalle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchPedido(parseInt(id));
    }
  }, [id]);

  const fetchPedido = async (pedidoId: number) => {
    try {
      setLoading(true);
      const data = await pedidoService.getById(pedidoId);
      setPedido(data);
    } catch (err: any) {
      setError('Error al cargar el pedido');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!pedido) return;

    try {
      const pdfBlob = await pedidoService.downloadPdf(pedido.id);
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Factura_${pedido.numeroFactura}.pdf`;
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err: any) {
      setError('Error al descargar el PDF');
      console.error('Error:', err);
    }
  };

  const handleDelete = async () => {
    if (!pedido) return;
    
    if (!window.confirm(`¿Estás seguro de que deseas eliminar la factura ${pedido.numeroFactura}?`)) {
      return;
    }

    try {
      await pedidoService.delete(pedido.id);
      navigate('/pedidos');
    } catch (err: any) {
      setError('Error al eliminar el pedido');
      console.error('Error:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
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

  if (error || !pedido) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <p style={{ color: '#dc2626', fontSize: '1.125rem', marginBottom: '1rem' }}>
            {error || 'Pedido no encontrado'}
          </p>
          <Link
            to="/pedidos"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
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
            Volver a Pedidos
          </Link>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: '0 0 0.25rem 0' }}>
                Factura {pedido.numeroFactura}
              </h1>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
                Creada el {formatDate(pedido.fechaPedido)}
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={handleDownloadPdf}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#8b5cf6'}
              >
                Descargar PDF
              </button>
              <button
                onClick={handleDelete}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
              >
                Eliminar
              </button>
              <Link
                to="/pedidos"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  textDecoration: 'none',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
              >
                Volver
              </Link>
            </div>
          </div>
        </div>

        {/* Información del Cliente */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
            Información del Cliente
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Nombre</p>
              <p style={{ fontSize: '1rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                {pedido.cliente?.nombre || 'Cliente no encontrado'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>RUC</p>
              <p style={{ fontSize: '1rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                {pedido.cliente?.ruc || 'N/A'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Dirección</p>
              <p style={{ fontSize: '1rem', color: '#111827', margin: 0 }}>
                {pedido.cliente?.direccion || 'No especificada'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Contacto</p>
              <p style={{ fontSize: '1rem', color: '#111827', margin: 0 }}>
                {pedido.cliente?.telefono && (
                  <span>Tel: {pedido.cliente.telefono}<br /></span>
                )}
                {pedido.cliente?.email && (
                  <span>Email: {pedido.cliente.email}</span>
                )}
                {!pedido.cliente?.telefono && !pedido.cliente?.email && 'No especificado'}
              </p>
            </div>
          </div>
        </div>

        {/* Detalles del Pedido */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
            Productos
          </h3>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: '#f9fafb' }}>
                <tr>
                  <th style={{ 
                    padding: '0.75rem 1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#6b7280',
                    textTransform: 'uppercase'
                  }}>
                    Producto
                  </th>
                  <th style={{ 
                    padding: '0.75rem 1rem',
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#6b7280',
                    textTransform: 'uppercase'
                  }}>
                    Cantidad
                  </th>
                  <th style={{ 
                    padding: '0.75rem 1rem',
                    textAlign: 'right',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#6b7280',
                    textTransform: 'uppercase'
                  }}>
                    Precio Unit.
                  </th>
                  <th style={{ 
                    padding: '0.75rem 1rem',
                    textAlign: 'right',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#6b7280',
                    textTransform: 'uppercase'
                  }}>
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {pedido.detallesPedido.map((detalle) => (
                  <tr key={detalle.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                        {detalle.producto?.nombre || 'Producto no encontrado'}
                      </div>
                      {detalle.producto?.descripcion && (
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                          {detalle.producto.descripcion}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', color: '#111827' }}>
                      {detalle.cantidad}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#111827' }}>
                      {formatCurrency(detalle.precioUnitario)}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                      {formatCurrency(detalle.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totales */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
            Resumen de Totales
          </h3>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ minWidth: '300px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontSize: '0.875rem' }}>
                <span style={{ color: '#6b7280' }}>Subtotal:</span>
                <span style={{ color: '#111827' }}>{formatCurrency(pedido.subtotal)}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontSize: '0.875rem' }}>
                <span style={{ color: '#6b7280' }}>
                  {pedido.tipoImpuesto} ({pedido.porcentajeImpuesto}%):
                </span>
                <span style={{ color: '#111827' }}>{formatCurrency(pedido.impuesto)}</span>
              </div>
              
              <hr style={{ border: 'none', borderTop: '2px solid #e5e7eb', margin: '0.75rem 0' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontSize: '1.125rem', fontWeight: '700' }}>
                <span style={{ color: '#111827' }}>Total:</span>
                <span style={{ color: '#2563eb' }}>{formatCurrency(pedido.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Información Adicional */}
        <div style={{
          backgroundColor: 'white',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          borderRadius: '0.5rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
            Información Adicional
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Número de Factura</p>
              <p style={{ fontSize: '1rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                {pedido.numeroFactura}
              </p>
            </div>
            
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Tipo de Impuesto</p>
              <p style={{ fontSize: '1rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                {pedido.tipoImpuesto} ({pedido.porcentajeImpuesto}%)
              </p>
            </div>
            
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Fecha de Creación</p>
              <p style={{ fontSize: '1rem', color: '#111827', margin: 0 }}>
                {formatDate(pedido.fechaPedido)}
              </p>
            </div>
            
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.25rem 0' }}>Total de Productos</p>
              <p style={{ fontSize: '1rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                {pedido.detallesPedido.reduce((sum, d) => sum + d.cantidad, 0)} unidades
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PedidoDetalle;
