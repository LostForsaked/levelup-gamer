import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api/api';
import { useCart } from '../context/CartContext';
import { formatoCLP } from '../utils/formato';

export default function CompraExitosa() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { vaciar } = useCart();

  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState('');

  // GET /pagos/webpay/resultado?token=... -> resumen de la boleta
  useEffect(() => {
    if (!token) {
      setError('No se encontró la información de la compra.');
      return;
    }
    api.get('/pagos/webpay/resultado', { params: { token } })
      .then(({ data }) => {
        setBoleta(data);
        // El carrito se vacía solo cuando el pago está confirmado.
        if (data.estado === 'PAGADA') vaciar();
      })
      .catch((e) => setError(mensajeDeError(e)));
  }, [token]);

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link to="/">Volver al inicio</Link>
      </div>
    );
  }
  if (!boleta) {
    return <div className="text-center py-5"><div className="spinner-border" role="status" /></div>;
  }

  // Si alguien entra a esta página sin haber pagado, no se muestra como compra exitosa.
  if (boleta.estado !== 'PAGADA') {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          El pago de esta orden no está confirmado (estado: {boleta.estado}).
        </div>
        <Link to="/carrito">Volver al carrito</Link>
      </div>
    );
  }

  return (
    <div className="container py-5" style={{ maxWidth: 720 }}>
      <div className="alert alert-success">
        <h4 className="alert-heading mb-1">¡Compra exitosa!</h4>
        Gracias por tu compra, {boleta.nombreCliente}. Enviamos la confirmación a {boleta.correoCliente}.
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Boleta N° {boleta.id}</h5>
          <p className="text-muted mb-3">
            {new Date(boleta.fecha).toLocaleString('es-CL')} · Envío a: {boleta.direccionEnvio}
          </p>

          <table className="table">
            <thead>
              <tr><th>Producto</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr>
            </thead>
            <tbody>
              {boleta.detalles.map((d) => (
                <tr key={d.idProducto}>
                  <td>{d.nombreProducto}</td>
                  <td className="text-center">{d.cantidad}</td>
                  <td className="text-end">{formatoCLP(d.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="d-flex justify-content-between"><span>Neto</span><span>{formatoCLP(boleta.neto)}</span></div>
          <div className="d-flex justify-content-between"><span>IVA (19%)</span><span>{formatoCLP(boleta.iva)}</span></div>
          <div className="d-flex justify-content-between fs-5 fw-bold">
            <span>Total</span><span>{formatoCLP(boleta.total)}</span>
          </div>
        </div>
      </div>

      <Link to="/productos" className="btn btn-primary mt-4">Seguir comprando</Link>
    </div>
  );
}