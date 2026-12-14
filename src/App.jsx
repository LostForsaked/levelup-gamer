import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Productos from './pages/Productos';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import CompraExitosa from './pages/CompraExitosa';
import PagoFallido from './pages/PagoFallido';
import Login from './pages/Login';
import Registro from './pages/Registro';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProductos from './pages/admin/AdminProductos';
import AdminProductoForm from './pages/admin/AdminProductoForm';
import AdminUsuarios from './pages/admin/AdminUsuarios';
import AdminUsuarioForm from './pages/admin/AdminUsuarioForm';
import AdminOrdenes from './pages/admin/AdminOrdenes';
import AdminOrdenDetalle from './pages/admin/AdminOrdenDetalle';
import Ofertas from './pages/Ofertas';
import Categorias from './pages/Categorias';
import AdminCriticos from './pages/admin/AdminCriticos';
import AdminCategorias from './pages/admin/AdminCategorias';
import Blogs from './pages/Blogs';
import DetalleBlog from './pages/DetalleBlog';
import Contacto from './pages/Contacto';
import Nosotros from './pages/Nosotros';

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
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/compra-exitosa" element={<CompraExitosa />} />
        <Route path="/pago-fallido" element={<PagoFallido />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/nosotros" element={<Nosotros/>} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:id" element={<DetalleBlog />} />
        <Route path="/contacto" element={<Contacto/>} />
      </Route>

      {/* ---------- Panel: Administrador y Vendedor (el Vendedor solo ve productos y órdenes) ---------- */}
      <Route element={<ProtectedRoute roles={['ADMINISTRADOR', 'VENDEDOR']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/productos" element={<AdminProductos />} />
          <Route path="/admin/ordenes" element={<AdminOrdenes />} />
          <Route path="/admin/ordenes/:id" element={<AdminOrdenDetalle />} />
        </Route>
      </Route>

      {/* ---------- Panel: solo Administrador ---------- */}
      <Route element={<ProtectedRoute roles={['ADMINISTRADOR']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/productos/nuevo" element={<AdminProductoForm />} />
          <Route path="/admin/productos/:id/editar" element={<AdminProductoForm />} />
          <Route path="/admin/criticos" element={<AdminCriticos />} />
          <Route path="/admin/categorias" element={<AdminCategorias />} />
          <Route path="/admin/usuarios" element={<AdminUsuarios />} />
          <Route path="/admin/usuarios/nuevo" element={<AdminUsuarioForm />} />
          <Route path="/admin/usuarios/:id/editar" element={<AdminUsuarioForm />} />
        </Route>
      </Route>

      <Route path="*" element={<Pendiente nombre="Página no encontrada" />} />
    </Routes>
  );
}