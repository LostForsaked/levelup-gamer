import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Home from './pages/Home';
import Productos from './pages/Productos';
import DetalleProducto from './pages/DetalleProducto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import CompraExitosa from './pages/CompraExitosa';
import PagoFallido from './pages/PagoFallido';

// Marcador temporal: cada uno se reemplaza por su página real a medida que la hagamos.
const Pendiente = ({ nombre }) => (
  <div className="container py-5">
    <h2>{nombre}</h2>
    <p className="text-muted">Página pendiente</p>
  </div>
);

export default function App() {
  return (
    <Routes>
      {/* ---------- Tienda (pública), con menú y footer ---------- */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<DetalleProducto />} />
        <Route path="/categorias" element={<Pendiente nombre="Categorías" />} />
        <Route path="/ofertas" element={<Pendiente nombre="Ofertas" />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<Checkout />} />
        {/* Rutas a las que el backend redirige al cliente después de Webpay */}
        <Route path="/compra-exitosa" element={<CompraExitosa />} />
        <Route path="/pago-fallido" element={<PagoFallido />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/nosotros" element={<Pendiente nombre="Nosotros" />} />
        <Route path="/blogs" element={<Pendiente nombre="Blogs" />} />
        <Route path="/blogs/:id" element={<Pendiente nombre="Detalle del blog" />} />
        <Route path="/contacto" element={<Pendiente nombre="Contacto" />} />
      </Route>

      {/* ---------- Admin y Vendedor (el Vendedor solo ve productos y órdenes) ---------- */}
      <Route element={<ProtectedRoute roles={['ADMINISTRADOR', 'VENDEDOR']} />}>
        <Route path="/admin/productos" element={<Pendiente nombre="Admin: productos" />} />
        <Route path="/admin/ordenes" element={<Pendiente nombre="Admin: órdenes" />} />
        <Route path="/admin/ordenes/:id" element={<Pendiente nombre="Admin: detalle de orden" />} />
      </Route>

      {/* ---------- Solo Administrador ---------- */}
      <Route element={<ProtectedRoute roles={['ADMINISTRADOR']} />}>
        <Route path="/admin" element={<Pendiente nombre="Admin: dashboard" />} />
        <Route path="/admin/productos/nuevo" element={<Pendiente nombre="Admin: nuevo producto" />} />
        <Route path="/admin/productos/:id/editar" element={<Pendiente nombre="Admin: editar producto" />} />
        <Route path="/admin/criticos" element={<Pendiente nombre="Admin: productos críticos" />} />
        <Route path="/admin/categorias" element={<Pendiente nombre="Admin: categorías" />} />
        <Route path="/admin/usuarios" element={<Pendiente nombre="Admin: usuarios" />} />
        <Route path="/admin/usuarios/nuevo" element={<Pendiente nombre="Admin: nuevo usuario" />} />
        <Route path="/admin/usuarios/:id/editar" element={<Pendiente nombre="Admin: editar usuario" />} />
      </Route>

      <Route path="*" element={<Pendiente nombre="Página no encontrada" />} />
    </Routes>
  );
}