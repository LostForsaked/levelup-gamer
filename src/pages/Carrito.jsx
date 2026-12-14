import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatoCLP, desgloseIva, alFallar, IMAGEN_POR_DEFECTO } from '../utils/formato';

export default function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, total } = useCart();
  const { neto, iva } = desgloseIva(total);

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h2>Tu carrito está vacío</h2>
        <p className="text-muted">Agrega productos para comenzar tu compra.</p>
        <Link to="/productos" className="btn btn-primary">Ver productos</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h2 className="mb-4">Carrito de compras</h2>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th style={{ width: 110 }}>Cantidad</th>
                  <th className="text-end">Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img src={i.imagen || IMAGEN_POR_DEFECTO} onError={alFallar} alt={i.nombre}
                             style={{ width: 64, height: 64, objectFit: 'cover' }} className="rounded" />
                        <div>
                          <Link to={`/productos/${i.id}`} className="text-decoration-none">{i.nombre}</Link>
                          <div className="text-muted small">{formatoCLP(i.precio)} c/u</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {/* La cantidad va de 1 hasta el stock disponible */}
                      <input type="number" className="form-control form-control-sm" min="1" max={i.stock}
                             value={i.cantidad}
                             onChange={(e) => cambiarCantidad(i.id, Number(e.target.value) || 1)} />
                      <div className="form-text">Máx. {i.stock}</div>
                    </td>
                    <td className="text-end fw-semibold">{formatoCLP(i.precio * i.cantidad)}</td>
                    <td className="text-end">
                      <button className="btn btn-outline-danger btn-sm" onClick={() => quitar(i.id)}>
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn btn-link text-danger p-0" onClick={vaciar}>Vaciar carrito</button>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Resumen</h5>
              <div className="d-flex justify-content-between"><span>Neto</span><span>{formatoCLP(neto)}</span></div>
              <div className="d-flex justify-content-between"><span>IVA (19%)</span><span>{formatoCLP(iva)}</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold">
                <span>Total</span><span>{formatoCLP(total)}</span>
              </div>
              <p className="text-muted small">Los precios ya incluyen IVA.</p>
              <Link to="/checkout" className="btn btn-primary w-100">Ir a pagar</Link>
              <Link to="/productos" className="btn btn-outline-secondary w-100 mt-2">Seguir comprando</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}