import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api/api';
import { useCart } from '../context/CartContext';
import { formatoCLP, alFallar, IMAGEN_POR_DEFECTO } from '../utils/formato';

export default function DetalleProducto() {
  const { id } = useParams(); // el :id de la ruta /productos/:id
  const { agregar } = useCart();

  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const [error, setError] = useState('');

  // GET /productos/{id}
  useEffect(() => {
    api.get(`/productos/${id}`)
      .then(({ data }) => setProducto(data))
      .catch((e) =>
        setError(e.response?.status === 404 ? 'Producto no encontrado' : mensajeDeError(e))
      );
  }, [id]);

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link to="/productos">Volver a productos</Link>
      </div>
    );
  }
  if (!producto) {
    return <div className="text-center py-5"><div className="spinner-border" role="status" /></div>;
  }

  const sinStock = producto.stock <= 0;
  // Aviso cuando el stock es igual o menor al stock crítico definido por el administrador.
  const pocoStock = !sinStock && producto.stockCritico != null && producto.stock <= producto.stockCritico;

  const cambiarCantidad = (e) => {
    const valor = Number(e.target.value) || 1;
    setCantidad(Math.max(1, Math.min(valor, producto.stock)));
  };

  const anadir = () => {
    agregar(producto, cantidad);
    setAgregado(true);
  };

  return (
    <div className="container py-5">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/productos">Productos</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{producto.nombre}</li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-md-6">
          <img src={producto.imagen || IMAGEN_POR_DEFECTO} onError={alFallar}
               alt={producto.nombre} className="img-fluid rounded shadow-sm w-100"
               style={{ maxHeight: 440, objectFit: 'cover' }} />
        </div>

        <div className="col-md-6">
          {producto.enOferta && <span className="badge bg-danger mb-2">Oferta</span>}
          <h2>{producto.nombre}</h2>
          <p className="text-muted">
            {producto.nombreCategoria}{producto.plataforma && ` · ${producto.plataforma}`}
            {' · '}Código {producto.codigo}
          </p>
          <p className="display-6 fw-bold">{formatoCLP(producto.precio)}</p>
          <p>{producto.descripcion || 'Sin descripción.'}</p>

          {sinStock && <div className="alert alert-secondary">Producto sin stock</div>}
          {pocoStock && <div className="alert alert-warning">¡Quedan pocas unidades! ({producto.stock})</div>}
          {!sinStock && !pocoStock && <p className="text-success">Stock disponible: {producto.stock}</p>}

          {!sinStock && (
            <div className="d-flex align-items-center gap-3 mb-3">
              <label htmlFor="cantidad" className="form-label mb-0">Cantidad</label>
              <input id="cantidad" type="number" className="form-control" style={{ width: 100 }}
                     min="1" max={producto.stock} value={cantidad} onChange={cambiarCantidad} />
            </div>
          )}

          <button className="btn btn-primary btn-lg" disabled={sinStock} onClick={anadir}>
            Añadir al carrito
          </button>

          {agregado && (
            <div className="alert alert-success mt-3">
              Producto añadido. <Link to="/carrito">Ver carrito</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}