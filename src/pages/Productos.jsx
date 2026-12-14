import { useEffect, useState } from 'react';
import api, { mensajeDeError } from '../api/api';
import ProductCard from '../components/ProductCard';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [texto, setTexto] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /productos?q=texto. Se espera 300 ms después de la última tecla
  // para no llamar a la API por cada letra.
  useEffect(() => {
    const espera = setTimeout(() => {
      setCargando(true);
      api.get('/productos', { params: texto.trim() ? { q: texto.trim() } : {} })
        .then(({ data }) => { setProductos(data); setError(''); })
        .catch((e) => setError(mensajeDeError(e)))
        .finally(() => setCargando(false));
    }, 300);
    return () => clearTimeout(espera);
  }, [texto]);

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <h2 className="mb-0">Productos</h2>
        <input type="search" className="form-control" style={{ maxWidth: 360 }}
               placeholder="Buscar por nombre..." value={texto}
               onChange={(e) => setTexto(e.target.value)} />
      </div>

      {cargando && <div className="text-center py-5"><div className="spinner-border" role="status" /></div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!cargando && !error && productos.length === 0 && (
        <div className="alert alert-info">No se encontraron productos.</div>
      )}

      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
        {productos.map((p) => (
          <div className="col" key={p.id}><ProductCard producto={p} /></div>
        ))}
      </div>
    </div>
  );
}