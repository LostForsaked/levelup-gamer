import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { formatoCLP } from '../../utils/formato';

export default function AdminProductos() {
  const { rol } = useAuth();
  const esAdmin = rol === 'ADMINISTRADOR';

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /productos
  useEffect(() => {
    api.get('/productos')
      .then(({ data }) => setProductos(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  // DELETE /productos/{id}. Si el producto ya fue vendido, el backend responde 409.
  const eliminar = async (producto) => {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;
    try {
      await api.delete(`/productos/${producto.id}`);
      setProductos((actual) => actual.filter((p) => p.id !== producto.id));
      setError('');
    } catch (e) {
      setError(mensajeDeError(e));
    }
  };

  // Un producto es crítico cuando su stock es igual o menor al stock crítico definido.
  const esCritico = (p) => p.stockCritico != null && p.stock <= p.stockCritico;
  const criticos = productos.filter(esCritico).length;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Productos</h2>
        {esAdmin && <Link to="/admin/productos/nuevo" className="btn btn-primary">Nuevo producto</Link>}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {criticos > 0 && (
        <div className="alert alert-warning">Atención: {criticos} producto(s) con stock crítico (en amarillo).</div>
      )}
      {cargando && <div className="spinner-border" role="status" />}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Código</th><th>Nombre</th><th>Categoría</th>
              <th className="text-end">Precio</th><th className="text-center">Stock</th><th>Oferta</th>
              {esAdmin && <th></th>}
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className={esCritico(p) ? 'table-warning' : ''}>
                <td>{p.codigo}</td>
                <td><Link to={`/productos/${p.id}`} className="text-decoration-none">{p.nombre}</Link></td>
                <td>{p.nombreCategoria}</td>
                <td className="text-end">{formatoCLP(p.precio)}</td>
                <td className="text-center">
                  {p.stock} {esCritico(p) && <span className="badge bg-warning text-dark">Crítico</span>}
                </td>
                <td>{p.enOferta ? <span className="badge bg-danger">Oferta</span> : '—'}</td>
                {esAdmin && (
                  <td className="text-end text-nowrap">
                    <Link to={`/admin/productos/${p.id}/editar`} className="btn btn-outline-primary btn-sm me-1">Editar</Link>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => eliminar(p)}>Eliminar</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}