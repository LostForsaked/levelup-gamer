import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { usuario, rol, esPersonal, logout } = useAuth();
  const { cantidadTotal } = useCart();
  const navigate = useNavigate();

  const salir = () => {
    logout();
    navigate('/');
  };

  // NavLink marca como "active" el enlace de la página actual.
  const enlace = ({ isActive }) => 'nav-link' + (isActive ? ' active fw-semibold' : '');

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">Level Up Gamer</Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse"
                data-bs-target="#menuPrincipal" aria-controls="menuPrincipal"
                aria-expanded="false" aria-label="Mostrar menú">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="menuPrincipal">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className={enlace} to="/" end>Home</NavLink></li>
            <li className="nav-item"><NavLink className={enlace} to="/productos">Productos</NavLink></li>
            <li className="nav-item"><NavLink className={enlace} to="/categorias">Categorías</NavLink></li>
            <li className="nav-item"><NavLink className={enlace} to="/ofertas">Ofertas</NavLink></li>
            <li className="nav-item"><NavLink className={enlace} to="/nosotros">Nosotros</NavLink></li>
            <li className="nav-item"><NavLink className={enlace} to="/blogs">Blogs</NavLink></li>
            <li className="nav-item"><NavLink className={enlace} to="/contacto">Contacto</NavLink></li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            <Link to="/carrito" className="btn btn-outline-light position-relative">
              Carrito
              {cantidadTotal > 0 && <span className="badge bg-danger ms-2">{cantidadTotal}</span>}
            </Link>

            {usuario ? (
              <>
                <span className="text-light small d-none d-lg-inline">Hola, {usuario.nombre}</span>
                {/* El panel solo se ofrece al personal (Administrador y Vendedor) */}
                {esPersonal && (
                  <Link className="btn btn-warning btn-sm"
                        to={rol === 'ADMINISTRADOR' ? '/admin' : '/admin/productos'}>
                    Panel
                  </Link>
                )}
                <button className="btn btn-outline-light btn-sm" onClick={salir}>Salir</button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-light btn-sm" to="/login">Ingresar</Link>
                <Link className="btn btn-primary btn-sm" to="/registro">Registrarse</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}