import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../api/api';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /productos -> se muestran los primeros 8 como destacados.
  useEffect(() => {
    api.get('/productos')
      .then(({ data }) => setProductos(data.slice(0, 8)))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  return (
    <>
      {/* Componente principal con la información de la tienda */}
      <section className="bg-dark text-white py-5">
        <div className="container text-center py-4">
          <h1 className="display-5 fw-bold">Level Up Gamer</h1>
          <p className="lead">Videojuegos y periféricos para llevar tu juego al siguiente nivel.</p>
          <Link to="/productos" className="btn btn-primary btn-lg">Ver productos</Link>
        </div>
      </section>

      <div className="container py-5">
        <h2 className="mb-4">Productos destacados</h2>
        {cargando && <div className="text-center py-5"><div className="spinner-border" role="status" /></div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
          {productos.map((p) => (
            <div className="col" key={p.id}><ProductCard producto={p} /></div>
          ))}
        </div>
      </div>
    </>
  );
}