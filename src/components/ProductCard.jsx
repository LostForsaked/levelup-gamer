import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatoCLP, alFallar, IMAGEN_POR_DEFECTO } from '../utils/formato';

// Tarjeta de producto: imagen, nombre, precio y botón de añadir al carrito.
export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const sinStock = producto.stock <= 0;

  return (
        <div className="card h-100 producto-card">
      <Link to={`/productos/${producto.id}`} className="producto-img">
        <img src={producto.imagen || IMAGEN_POR_DEFECTO} onError={alFallar}
             className="card-img-top" alt={producto.nombre}
             style={{ height: 200, objectFit: 'cover' }} />
      </Link>
      <div className="card-body d-flex flex-column">
        {producto.enOferta && <span className="badge bg-danger align-self-start mb-2">Oferta</span>}
        <h6 className="card-title">
          <Link to={`/productos/${producto.id}`} className="text-decoration-none text-dark">
            {producto.nombre}
          </Link>
        </h6>
        <p className="text-muted small mb-1">
          {producto.nombreCategoria}{producto.plataforma && ` · ${producto.plataforma}`}
        </p>
        <p className="fw-bold fs-5 mt-auto mb-2">{formatoCLP(producto.precio)}</p>
        <button className="btn btn-primary" disabled={sinStock}
                onClick={() => agregar(producto, 1)}>
          {sinStock ? 'Sin stock' : 'Añadir al carrito'}
        </button>
      </div>
    </div>
  );
}