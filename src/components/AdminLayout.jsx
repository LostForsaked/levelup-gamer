import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Estructura del panel: menú vertical a la izquierda y el contenido a la derecha.
// El Vendedor solo ve Productos y Órdenes; el Administrador ve todo.
export default function AdminLayout() {
  const { usuario, rol, logout } = useAuth();
  const navigate = useNavigate();
  const esAdmin = rol === 'ADMINISTRADOR';

  const salir = () => {
    logout();
    navigate('/');
  };
  const enlace = ({ isActive }) => 'nav-link text-light' + (isActive ? ' active bg-primary' : '');

  return (
    <div className="container-fluid">
      <div className="row min-vh-100">
        <aside className="col-md-3 col-lg-2 bg-dark text-light p-3">
          <h5 className="mb-0">Level Up Gamer</h5>
          <p className="small text-secondary mb-3">{usuario?.nombre} · {usuario?.tipoUsuario}</p>

          <nav className="nav nav-pills flex-column gap-1">
            {esAdmin && <NavLink className={enlace} to="/admin" end>Dashboard</NavLink>}
            <NavLink className={enlace} to="/admin/productos">Productos</NavLink>
            {esAdmin && <NavLink className={enlace} to="/admin/criticos">Productos críticos</NavLink>}
            {esAdmin && <NavLink className={enlace} to="/admin/categorias">Categorías</NavLink>}
            {esAdmin && <NavLink className={enlace} to="/admin/usuarios">Usuarios</NavLink>}
            <NavLink className={enlace} to="/admin/ordenes">Órdenes</NavLink>
          </nav>

          <hr className="border-secondary" />
          <Link className="btn btn-outline-light btn-sm w-100 mb-2" to="/">Ir a la tienda</Link>
          <button className="btn btn-outline-danger btn-sm w-100" onClick={salir}>Cerrar sesión</button>
        </aside>

        <section className="col-md-9 col-lg-10 p-4">
          <Outlet />
        </section>
      </div>
    </div>
  );
}