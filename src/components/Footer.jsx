import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-5">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <span>© {new Date().getFullYear()} Level Up Gamer. Todos los derechos reservados.</span>
        <div className="d-flex gap-3">
          <Link className="text-light" to="/nosotros">Nosotros</Link>
          <Link className="text-light" to="/blogs">Blogs</Link>
          <Link className="text-light" to="/contacto">Contacto</Link>
        </div>
      </div>
    </footer>
  );
}