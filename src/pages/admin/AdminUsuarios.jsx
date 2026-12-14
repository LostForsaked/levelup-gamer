import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { useNotificaciones } from '../../context/NotificacionesContext';

// El backend a veces entrega la región con otra mayúscula; esto acepta ambas.
const regionDe = (u) => u.region ?? u.Region ?? '';

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const { notificar } = useNotificaciones();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);

  // GET /usuarios (solo Administrador)
  useEffect(() => {
    api.get('/usuarios')
      .then(({ data }) => setUsuarios(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  // DELETE /usuarios/{id}. Si el usuario tiene compras, el backend responde 409.
  const eliminar = async () => {
    if (!usuarioAEliminar) return;
    const usuario = usuarioAEliminar;
    setUsuarioAEliminar(null);

    try {
      await api.delete(`/usuarios/${usuario.id}`);
      setUsuarios((actual) => actual.filter((x) => x.id !== usuario.id));
      setError('');
      notificar(`${usuario.nombre} ${usuario.apellidos} fue eliminado.`, 'success');
    } catch (e) {
      notificar(mensajeDeError(e), 'danger');
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Usuarios</h2>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary">Nuevo usuario</Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <div className="spinner-border" role="status" />}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Tipo</th><th>Región / Comuna</th><th></th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.run ?? '—'}</td>
                <td>{u.nombre} {u.apellidos}</td>
                <td>{u.correo}</td>
                <td><span className="badge bg-secondary">{u.tipoUsuario}</span></td>
                <td>{regionDe(u) || '—'}{u.comuna && ` / ${u.comuna}`}</td>
                <td className="text-end text-nowrap">
                  <Link to={`/admin/usuarios/${u.id}/editar`} className="btn btn-outline-primary btn-sm me-1">Editar</Link>
                  {/* Un administrador no puede eliminar su propia cuenta */}
                  <button className="btn btn-outline-danger btn-sm" disabled={u.id === yo?.id}
                          onClick={() => setUsuarioAEliminar(u)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {usuarioAEliminar && (
        <div
          className="confirmacion-overlay"
          onClick={() => setUsuarioAEliminar(null)}
          onKeyDown={(evento) => {
            if (evento.key === 'Escape') setUsuarioAEliminar(null);
          }}
        >
          <section
            className="confirmacion-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmacion-titulo"
            aria-describedby="confirmacion-mensaje"
            onClick={(evento) => evento.stopPropagation()}
          >
            <span className="confirmacion-icono" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
              </svg>
            </span>
            <h3 id="confirmacion-titulo">¿Eliminar usuario?</h3>
            <p id="confirmacion-mensaje">
              Vas a eliminar a <strong>{usuarioAEliminar.nombre} {usuarioAEliminar.apellidos}</strong>.
              Esta acción no se puede deshacer.
            </p>
            <div className="confirmacion-acciones">
              <button
                type="button"
                className="confirmacion-cancelar"
                autoFocus
                onClick={() => setUsuarioAEliminar(null)}
              >
                Cancelar
              </button>
              <button type="button" className="confirmacion-eliminar" onClick={eliminar}>
                Sí, eliminar
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}