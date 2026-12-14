import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import { formatoCLP } from '../../utils/formato';

export default function AdminDashboard() {
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  // GET /reportes/resumen (solo Administrador)
  useEffect(() => {
    api.get('/reportes/resumen')
      .then(({ data }) => setResumen(data))
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!resumen) return <div className="spinner-border" role="status" />;

  const tarjeta = (titulo, valor, clase = 'bg-white') => (
    <div className="col-sm-6 col-xl-3">
      <div className={`card shadow-sm h-100 ${clase}`}>
        <div className="card-body">
          <div className="text-muted small">{titulo}</div>
          <div className="fs-3 fw-bold">{valor}</div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <h2 className="mb-4">Dashboard</h2>

      {resumen.productosCriticos > 0 && (
        <div className="alert alert-warning">
          Hay {resumen.productosCriticos} producto(s) con stock crítico.{' '}
          <Link to="/admin/criticos">Ver productos críticos</Link>
        </div>
      )}

      <div className="row g-3 mb-4">
        {tarjeta('Productos', resumen.totalProductos)}
        {tarjeta('Stock crítico', resumen.productosCriticos, resumen.productosCriticos > 0 ? 'border-warning' : 'bg-white')}
        {tarjeta('Usuarios', resumen.totalUsuarios)}
        {tarjeta('Órdenes', resumen.totalBoletas)}
        {tarjeta('Ventas totales (pagadas)', formatoCLP(resumen.ventasTotales))}
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title">Productos más vendidos</h5>
          {resumen.masVendidos.length === 0 ? (
            <p className="text-muted mb-0">Todavía no hay ventas pagadas.</p>
          ) : (
            <ol className="mb-0">
              {resumen.masVendidos.map((p) => (
                <li key={p.nombre}>{p.nombre} <span className="text-muted">({p.unidades} unidades)</span></li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </>
  );
}