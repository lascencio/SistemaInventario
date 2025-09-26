import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { pedidoService, clientService, productService } from '../services/api';
import { CreatePedido, CreateDetallePedido, Cliente, Producto } from '../types';
import Layout from '../components/Layout';

interface DetalleFormulario extends CreateDetallePedido {
  producto?: Producto;
  subtotal: number;
}

const PedidoForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  // Estados del formulario
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [mostrarListaClientes, setMostrarListaClientes] = useState(false);
  
  // Estados del pedido
  const [fechaPedido, setFechaPedido] = useState(new Date().toISOString().split('T')[0]);
  const [tipoImpuesto, setTipoImpuesto] = useState('IGV');
  const [porcentajeImpuesto, setPorcentajeImpuesto] = useState(18.00);
  const [detalles, setDetalles] = useState<DetalleFormulario[]>([]);
  
  // Estados de control
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoadingData(true);
      const [clientesData, productosData] = await Promise.all([
        clientService.getAll(),
        productService.getAll()
      ]);
      
      setClientes(clientesData);
      setProductos(productosData);
    } catch (err: any) {
      setError('Error al cargar los datos iniciales');
      console.error('Error:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const buscarClientes = async (termino: string) => {
    if (!termino.trim()) {
      setClientes(await clientService.getAll());
      return;
    }

    try {
      const resultado = await clientService.buscar(termino);
      setClientes(resultado);
    } catch (err: any) {
      console.error('Error al buscar clientes:', err);
    }
  };

  const handleBusquedaCliente = (value: string) => {
    setBusquedaCliente(value);
    setMostrarListaClientes(true);
    buscarClientes(value);
  };

  const seleccionarCliente = (cliente: Cliente) => {
    setClienteSeleccionado(cliente);
    setBusquedaCliente(cliente.nombre);
    setMostrarListaClientes(false);
  };

  const agregarDetalle = () => {
    const nuevoDetalle: DetalleFormulario = {
      productoId: 0,
      cantidad: 1,
      subtotal: 0
    };
    setDetalles([...detalles, nuevoDetalle]);
  };

  const actualizarDetalle = (index: number, campo: keyof DetalleFormulario, valor: any) => {
    const nuevosDetalles = [...detalles];
    nuevosDetalles[index] = { ...nuevosDetalles[index], [campo]: valor };

    // Si cambió el producto, actualizar la información
    if (campo === 'productoId') {
      const producto = productos.find(p => p.id === parseInt(valor));
      if (producto) {
        nuevosDetalles[index].producto = producto;
        nuevosDetalles[index].subtotal = producto.precio * nuevosDetalles[index].cantidad;
      }
    }

    // Si cambió la cantidad, recalcular subtotal
    if (campo === 'cantidad' && nuevosDetalles[index].producto) {
      nuevosDetalles[index].subtotal = nuevosDetalles[index].producto!.precio * parseInt(valor);
    }

    setDetalles(nuevosDetalles);
  };

  const eliminarDetalle = (index: number) => {
    const nuevosDetalles = detalles.filter((_, i) => i !== index);
    setDetalles(nuevosDetalles);
  };

  const calcularTotales = () => {
    const subtotal = detalles.reduce((sum, detalle) => sum + detalle.subtotal, 0);
    const impuesto = subtotal * (porcentajeImpuesto / 100);
    const total = subtotal + impuesto;

    return { subtotal, impuesto, total };
  };

  const validarFormulario = (): string | null => {
    if (!clienteSeleccionado) {
      return 'Debe seleccionar un cliente';
    }

    if (!fechaPedido) {
      return 'Debe especificar la fecha del pedido';
    }

    // Validar que la fecha no sea futura
    const hoy = new Date();
    const fechaSeleccionada = new Date(fechaPedido);
    if (fechaSeleccionada > hoy) {
      return 'La fecha del pedido no puede ser futura';
    }

    if (detalles.length === 0) {
      return 'Debe agregar al menos un producto';
    }

    // Validar cada detalle
    for (let i = 0; i < detalles.length; i++) {
      const detalle = detalles[i];
      
      if (!detalle.productoId || detalle.productoId === 0) {
        return `Debe seleccionar un producto en la línea ${i + 1}`;
      }

      if (!detalle.cantidad || detalle.cantidad <= 0) {
        return `La cantidad debe ser mayor a cero en la línea ${i + 1}`;
      }

      // Validar stock disponible
      const producto = detalle.producto;
      if (producto && detalle.cantidad > producto.cantidadStock) {
        return `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.cantidadStock}`;
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const errorValidacion = validarFormulario();
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setLoading(true);

    try {
      const pedidoData: CreatePedido = {
        clienteId: clienteSeleccionado!.id,
        fechaPedido,
        tipoImpuesto,
        porcentajeImpuesto,
        detallesPedido: detalles.map(d => ({
          productoId: d.productoId,
          cantidad: d.cantidad
        }))
      };

      const pedidoCreado = await pedidoService.create(pedidoData);
      
      // Descargar automáticamente el PDF
      try {
        const pdfBlob = await pedidoService.downloadPdf(pedidoCreado.id);
        const url = window.URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Factura_${pedidoCreado.numeroFactura}.pdf`;
        document.body.appendChild(link);
        link.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
      } catch (pdfError) {
        console.warn('Error al descargar PDF automáticamente:', pdfError);
      }

      navigate('/pedidos');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el pedido');
    } finally {
      setLoading(false);
    }
  };

  const { subtotal, impuesto, total } = calcularTotales();

  if (loadingData) {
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
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: '0 0 0.25rem 0' }}>
            {isEdit ? 'Editar Factura' : 'Nueva Factura'}
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
            {isEdit 
              ? 'Modifica los datos de la factura' 
              : 'Completa la información para crear una nueva factura'
            }
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {error && (
              <div style={{
                backgroundColor: '#fee2e2',
                border: '1px solid #f87171',
                color: '#b91c1c',
                padding: '0.75rem 1rem',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}>
                {error}
              </div>
            )}

            {/* Información del Cliente y Pedido */}
            <div style={{
              backgroundColor: 'white',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
              borderRadius: '0.5rem',
              padding: '1.5rem'
            }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
                Información General
              </h3>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1rem'
              }}>
                {/* Búsqueda de Cliente */}
                <div style={{ position: 'relative' }}>
                  <label htmlFor="cliente" style={{ 
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Cliente *
                  </label>
                  <input
                    type="text"
                    id="cliente"
                    value={busquedaCliente}
                    onChange={(e) => handleBusquedaCliente(e.target.value)}
                    onFocus={(e) => {
                      setMostrarListaClientes(true);
                      e.target.style.borderColor = '#2563eb';
                    }}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    placeholder="Buscar cliente por nombre o RUC..."
                    onBlur={(e) => {
                      setTimeout(() => {
                        setMostrarListaClientes(false);
                        e.target.style.borderColor = '#e5e7eb';
                      }, 200);
                    }}
                  />
                  
                  {mostrarListaClientes && clientes.length > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      zIndex: 10,
                      maxHeight: '200px',
                      overflowY: 'auto'
                    }}>
                      {clientes.slice(0, 5).map((cliente) => (
                        <div
                          key={cliente.id}
                          onClick={() => seleccionarCliente(cliente)}
                          style={{
                            padding: '0.75rem',
                            cursor: 'pointer',
                            borderBottom: '1px solid #f3f4f6'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                        >
                          <div style={{ fontWeight: '500', color: '#111827' }}>{cliente.nombre}</div>
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>RUC: {cliente.ruc}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {clienteSeleccionado && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      backgroundColor: '#f0f9ff',
                      border: '1px solid #0ea5e9',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}>
                      <strong>Cliente seleccionado:</strong> {clienteSeleccionado.nombre}<br />
                      <strong>RUC:</strong> {clienteSeleccionado.ruc}
                    </div>
                  )}
                </div>

                {/* Fecha del Pedido */}
                <div>
                  <label htmlFor="fecha" style={{ 
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Fecha del Pedido *
                  </label>
                  <input
                    type="date"
                    id="fecha"
                    value={fechaPedido}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setFechaPedido(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>

                {/* Tipo de Impuesto */}
                <div>
                  <label htmlFor="tipoImpuesto" style={{ 
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Tipo de Impuesto
                  </label>
                  <select
                    id="tipoImpuesto"
                    value={tipoImpuesto}
                    onChange={(e) => {
                      setTipoImpuesto(e.target.value);
                      setPorcentajeImpuesto(e.target.value === 'IGV' ? 18.00 : 12.00);
                    }}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  >
                    <option value="IGV">IGV (Perú) - 18%</option>
                    <option value="IVA">IVA (Ecuador) - 12%</option>
                  </select>
                </div>

                {/* Porcentaje de Impuesto */}
                <div>
                  <label htmlFor="porcentaje" style={{ 
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Porcentaje (%)
                  </label>
                  <input
                    type="number"
                    id="porcentaje"
                    value={porcentajeImpuesto}
                    onChange={(e) => setPorcentajeImpuesto(parseFloat(e.target.value) || 0)}
                    min="0"
                    max="100"
                    step="0.01"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                  Productos
                </h3>
                <button
                  type="button"
                  onClick={agregarDetalle}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#22c55e',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#16a34a'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#22c55e'}
                >
                  Agregar Producto
                </button>
              </div>

              {detalles.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                  No hay productos agregados. Haga clic en "Agregar Producto" para comenzar.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: '#f9fafb' }}>
                      <tr>
                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                          Producto
                        </th>
                        <th style={{ padding: '0.75rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                          Cantidad
                        </th>
                        <th style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                          Precio Unit.
                        </th>
                        <th style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                          Subtotal
                        </th>
                        <th style={{ padding: '0.75rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalles.map((detalle, index) => (
                        <tr key={index} style={{ borderTop: '1px solid #e5e7eb' }}>
                          <td style={{ padding: '0.75rem' }}>
                            <select
                              value={detalle.productoId}
                              onChange={(e) => actualizarDetalle(index, 'productoId', parseInt(e.target.value))}
                              style={{
                                width: '100%',
                                padding: '0.5rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.375rem',
                                fontSize: '0.875rem'
                              }}
                            >
                              <option value={0}>Seleccionar producto...</option>
                              {productos.map((producto) => (
                                <option key={producto.id} value={producto.id}>
                                  {producto.nombre} (Stock: {producto.cantidadStock})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                            <input
                              type="number"
                              value={detalle.cantidad}
                              onChange={(e) => actualizarDetalle(index, 'cantidad', parseInt(e.target.value) || 0)}
                              min="1"
                              max={detalle.producto?.cantidadStock || 999}
                              style={{
                                width: '80px',
                                padding: '0.5rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.375rem',
                                fontSize: '0.875rem',
                                textAlign: 'center'
                              }}
                            />
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.875rem' }}>
                            ${detalle.producto?.precio.toFixed(2) || '0.00'}
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '500' }}>
                            ${detalle.subtotal.toFixed(2)}
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => eliminarDetalle(index)}
                              style={{
                                padding: '0.25rem 0.5rem',
                                backgroundColor: '#dc2626',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.25rem',
                                fontSize: '0.75rem',
                                cursor: 'pointer'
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
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '300px', marginLeft: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span>{tipoImpuesto} ({porcentajeImpuesto}%):</span>
                  <span>${impuesto.toFixed(2)}</span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '0.5rem 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.125rem', fontWeight: '700', color: '#111827' }}>
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Botones */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: '1rem',
              backgroundColor: 'white',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
              borderRadius: '0.5rem',
              padding: '1.5rem'
            }}>
              <button
                type="button"
                onClick={() => navigate('/pedidos')}
                style={{
                  backgroundColor: 'white',
                  color: '#374151',
                  border: '2px solid #d1d5db',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                  e.currentTarget.style.borderColor = '#9ca3af';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || detalles.length === 0 || !clienteSeleccionado}
                style={{
                  backgroundColor: loading ? '#9ca3af' : '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
                onMouseOver={(e) => {
                  if (!loading) e.currentTarget.style.backgroundColor = '#1d4ed8';
                }}
                onMouseOut={(e) => {
                  if (!loading) e.currentTarget.style.backgroundColor = '#2563eb';
                }}
              >
                {loading && (
                  <div style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid transparent',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}></div>
                )}
                {loading ? 'Guardando...' : 'Crear Factura'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default PedidoForm;
