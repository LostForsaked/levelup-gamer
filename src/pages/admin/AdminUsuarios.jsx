import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import { useAuth } from '../../context/AuthContext';

// El backend a veces entrega la región con otra mayúscula; esto acepta ambas.
const regionDe = (u) => u.region ?? u.Region ?? '';

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /usuarios (solo Administrador)
  useEffect(() => {
    api.get('/usuarios')
      .then(({ data }) => setUsuarios(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  // DELETE /usuarios/{id}. Si el usuario tiene compras, el backend responde 409.
  const eliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario ${u.nombre} ${u.apellidos}?`)) return;
    try {
      await api.delete(`/usuarios/${u.id}`);
      setUsuarios((actual) => actual.filter((x) => x.id !== u.id));
      setError('');
    } catch (e) {
      setError(mensajeDeError(e));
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
                          onClick={() => eliminar(u)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}