import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import { claseEstado, formatoCLP } from '../../utils/formato';

export default function AdminOrdenDetalle() {
  const { id } = useParams();
  const [orden, setOrden] = useState(null);
  const [error, setError] = useState('');

  // GET /boletas/{id}
  useEffect(() => {
    api.get(`/boletas/${id}`)
      .then(({ data }) => setOrden(data))
      .catch((e) => setError(mensajeDeError(e)));
  }, [id]);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!orden) return <div className="spinner-border" role="status" />;

  return (
    <div style={{ maxWidth: 760 }}>
      <Link to="/admin/ordenes">← Volver a órdenes</Link>
      <h2 className="my-3">
        Orden N° {orden.id} <span className={`badge fs-6 ${claseEstado(orden.estado)}`}>{orden.estado}</span>
      </h2>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <p className="mb-1"><strong>Cliente:</strong> {orden.nombreCliente} ({orden.correoCliente})</p>
          <p className="mb-1"><strong>Dirección de envío:</strong> {orden.direccionEnvio}</p>
          <p className="mb-0"><strong>Fecha:</strong> {new Date(orden.fecha).toLocaleString('es-CL')}</p>
        </div>
      </div>

      <table className="table">
        <thead>
          <tr><th>Producto</th><th className="text-end">Precio</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr>
        </thead>
        <tbody>
          {orden.detalles.map((d) => (
            <tr key={d.idProducto}>
              <td>{d.nombreProducto}</td>
              <td className="text-end">{formatoCLP(d.precioUnitario)}</td>
              <td className="text-center">{d.cantidad}</td>
              <td className="text-end">{formatoCLP(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-end">
        <div>Neto: {formatoCLP(orden.neto)}</div>
        <div>IVA (19%): {formatoCLP(orden.iva)}</div>
        <div className="fs-5 fw-bold">Total: {formatoCLP(orden.total)}</div>
      </div>
    </div>
  );
}