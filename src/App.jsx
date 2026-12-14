import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Registro from './pages/Registro';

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
      {/* ---------- Tienda (pública) ---------- */}
      <Route path="/" element={<Pendiente nombre="Home" />} />
      <Route path="/productos" element={<Pendiente nombre="Productos" />} />
      <Route path="/productos/:id" element={<Pendiente nombre="Detalle del producto" />} />
      <Route path="/categorias" element={<Pendiente nombre="Categorías" />} />
      <Route path="/ofertas" element={<Pendiente nombre="Ofertas" />} />
      <Route path="/carrito" element={<Pendiente nombre="Carrito" />} />
      <Route path="/checkout" element={<Pendiente nombre="Checkout" />} />
      {/* Rutas a las que el backend redirige al cliente después de Webpay */}
      <Route path="/compra-exitosa" element={<Pendiente nombre="Compra exitosa" />} />
      <Route path="/pago-fallido" element={<Pendiente nombre="Pago fallido" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/nosotros" element={<Pendiente nombre="Nosotros" />} />
      <Route path="/blogs" element={<Pendiente nombre="Blogs" />} />
      <Route path="/blogs/:id" element={<Pendiente nombre="Detalle del blog" />} />
      <Route path="/contacto" element={<Pendiente nombre="Contacto" />} />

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