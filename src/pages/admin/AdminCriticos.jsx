import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';

export default function AdminCriticos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /productos/criticos: productos con stock igual o menor al stock crítico.
  useEffect(() => {
    api.get('/productos/criticos')
      .then(({ data }) => setProductos(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  return (
    <>
      <h2 className="mb-3">Productos con stock crítico</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <div className="spinner-border" role="status" />}
      {!cargando && !error && productos.length === 0 && (
        <div className="alert alert-success">No hay productos con stock crítico.</div>
      )}

      {productos.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr><th>Código</th><th>Nombre</th><th>Categoría</th>
                  <th className="text-center">Stock</th><th className="text-center">Stock crítico</th><th></th></tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id} className="table-warning">
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{p.nombreCategoria}</td>
                  <td className="text-center fw-bold">{p.stock}</td>
                  <td className="text-center">{p.stockCritico}</td>
                  <td className="text-end">
                    <Link to={`/admin/productos/${p.id}/editar`} className="btn btn-outline-primary btn-sm">
                      Reponer stock
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}