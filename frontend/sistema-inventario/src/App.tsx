import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';
import ProductoForm from './pages/ProductoForm';
import Clientes from './pages/Clientes';
import ClienteForm from './pages/ClienteForm';
import Pedidos from './pages/Pedidos';
import PedidoForm from './pages/PedidoForm';
import PedidoDetalle from './pages/PedidoDetalle';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Rutas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Rutas protegidas */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/productos" element={
              <ProtectedRoute>
                <Productos />
              </ProtectedRoute>
            } />
            
            <Route path="/productos/nuevo" element={
              <ProtectedRoute>
                <ProductoForm />
              </ProtectedRoute>
            } />
            
            <Route path="/productos/:id/editar" element={
              <ProtectedRoute>
                <ProductoForm />
              </ProtectedRoute>
            } />
            
            <Route path="/clientes" element={
              <ProtectedRoute>
                <Clientes />
              </ProtectedRoute>
            } />
            
            <Route path="/clientes/nuevo" element={
              <ProtectedRoute>
                <ClienteForm />
              </ProtectedRoute>
            } />
            
            <Route path="/clientes/:id/editar" element={
              <ProtectedRoute>
                <ClienteForm />
              </ProtectedRoute>
            } />
            
            <Route path="/pedidos" element={
              <ProtectedRoute>
                <Pedidos />
              </ProtectedRoute>
            } />
            
            <Route path="/pedidos/nuevo" element={
              <ProtectedRoute>
                <PedidoForm />
              </ProtectedRoute>
            } />
            
            <Route path="/pedidos/:id" element={
              <ProtectedRoute>
                <PedidoDetalle />
              </ProtectedRoute>
            } />
            
            {/* Redirección por defecto */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
