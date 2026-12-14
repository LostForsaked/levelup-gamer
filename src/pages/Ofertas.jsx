import { useEffect, useState } from 'react';
import api, { mensajeDeError } from '../api/api';
import ProductCard from '../components/ProductCard';

export default function Ofertas() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /productos/ofertas
  useEffect(() => {
    api.get('/productos/ofertas')
      .then(({ data }) => setProductos(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="container py-5">
      <h2 className="mb-4">Ofertas</h2>
      {cargando && <div className="text-center py-5"><div className="spinner-border" role="status" /></div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!cargando && !error && productos.length === 0 && (
        <div className="alert alert-info">Por ahora no hay productos en oferta.</div>
      )}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
        {productos.map((p) => (
          <div className="col" key={p.id}><ProductCard producto={p} /></div>
        ))}
      </div>
    </div>
  );
}