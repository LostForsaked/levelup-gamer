import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { mensajeDeError } from '../api/api';
import ProductCard from '../components/ProductCard';

export default function Categorias() {
  const [params, setParams] = useSearchParams();
  const seleccionada = params.get('c'); // id de la categoría elegida (?c=2)

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /categorias. Si no hay ninguna elegida, se selecciona la primera.
  useEffect(() => {
    api.get('/categorias')
      .then(({ data }) => {
        setCategorias(data);
        if (!params.get('c') && data.length > 0) setParams({ c: String(data[0].id) }, { replace: true });
      })
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  // GET /productos/categoria/{id} cada vez que cambia la categoría elegida.
  useEffect(() => {
    if (!seleccionada) return;
    setCargando(true);
    api.get(`/productos/categoria/${seleccionada}`)
      .then(({ data }) => { setProductos(data); setError(''); })
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, [seleccionada]);

  return (
    <div className="container py-5">
      <h2 className="mb-3">Categorías</h2>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {categorias.map((c) => (
          <button key={c.id} onClick={() => setParams({ c: String(c.id) })}
                  className={`btn ${String(c.id) === seleccionada ? 'btn-primary' : 'btn-outline-primary'}`}>
            {c.nombre}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <div className="text-center py-5"><div className="spinner-border" role="status" /></div>}
      {!cargando && !error && productos.length === 0 && (
        <div className="alert alert-info">No hay productos en esta categoría.</div>
      )}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
        {productos.map((p) => (
          <div className="col" key={p.id}><ProductCard producto={p} /></div>
        ))}
      </div>
    </div>
  );
}