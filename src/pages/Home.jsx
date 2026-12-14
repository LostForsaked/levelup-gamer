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
            <section className="hero text-white py-5">
        <div className="container text-center py-5">
          <h1 className="display-4 fw-bold">
            Sube de nivel con <span className="text-info">Level Up Gamer</span>
          </h1>
          <p className="lead mb-4">
            Videojuegos y periféricos para PC y consolas, con pago seguro por Webpay.
          </p>
          <Link to="/productos" className="btn btn-primary btn-lg me-2">Ver productos</Link>
          <Link to="/ofertas" className="btn btn-outline-light btn-lg">Ver ofertas</Link>
        </div>
      </section>

      <section className="container py-4">
        <div className="row g-3 text-center">
          {[
            ['🎮', 'Los mejores títulos', 'Juegos para PC, PlayStation, Xbox y Nintendo.'],
            ['🖱️', 'Periféricos pro', 'Teclados, mouse, audífonos y más.'],
            ['🔒', 'Pago seguro', 'Pagos con Webpay Plus.'],
          ].map(([icono, titulo, texto]) => (
            <div className="col-md-4" key={titulo}>
              <div className="card h-100 p-3">
                <div className="fs-1">{icono}</div>
                <h6 className="mb-1">{titulo}</h6>
                <p className="text-muted small mb-0">{texto}</p>
              </div>
            </div>
          ))}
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