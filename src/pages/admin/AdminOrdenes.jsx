import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import { claseEstado, formatoCLP } from '../../utils/formato';

export default function AdminOrdenes() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /boletas (Administrador y Vendedor)
  useEffect(() => {
    api.get('/boletas')
      .then(({ data }) => setOrdenes(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  return (
    <>
      <h2 className="mb-3">Órdenes</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <div className="spinner-border" role="status" />}
      {!cargando && !error && ordenes.length === 0 && <div className="alert alert-info">Aún no hay órdenes.</div>}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Estado</th><th className="text-end">Total</th><th></th></tr>
          </thead>
          <tbody>
            {ordenes.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{new Date(o.fecha).toLocaleString('es-CL')}</td>
                <td>{o.nombreCliente}<div className="text-muted small">{o.correoCliente}</div></td>
                <td><span className={`badge ${claseEstado(o.estado)}`}>{o.estado}</span></td>
                <td className="text-end">{formatoCLP(o.total)}</td>
                <td className="text-end">
                  <Link to={`/admin/ordenes/${o.id}`} className="btn btn-outline-primary btn-sm">Ver detalle</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}