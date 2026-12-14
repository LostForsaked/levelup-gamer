import { useEffect, useState } from 'react';
import api, { mensajeDeError } from '../../api/api';
import Campo from '../../components/Campo';
import { validarTexto } from '../../utils/validaciones';

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [nombre, setNombre] = useState('');
  const [editandoId, setEditandoId] = useState(null); // null = creando una nueva
  const [tocado, setTocado] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  // GET /categorias
  const cargar = () =>
    api.get('/categorias')
      .then(({ data }) => setCategorias(data))
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));

  useEffect(() => { cargar(); }, []);

  const errorNombre = validarTexto(nombre, 100);

  const guardar = async (e) => {
    e.preventDefault();
    setTocado(true);
    if (errorNombre) return;
    try {
      // PUT /categorias/{id} al editar, POST /categorias al crear. 409 = nombre repetido.
      if (editandoId) await api.put(`/categorias/${editandoId}`, { nombre: nombre.trim() });
      else await api.post('/categorias', { nombre: nombre.trim() });
      cancelar();
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  };

  const editar = (c) => {
    setEditandoId(c.id);
    setNombre(c.nombre);
    setTocado(false);
    setError('');
  };

  const cancelar = () => {
    setEditandoId(null);
    setNombre('');
    setTocado(false);
    setError('');
  };

  // DELETE /categorias/{id}. Si tiene productos, el backend responde 409.
  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    try {
      await api.delete(`/categorias/${c.id}`);
      setCategorias((actual) => actual.filter((x) => x.id !== c.id));
      setError('');
    } catch (err) {
      setError(mensajeDeError(err));
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <h2 className="mb-3">Categorías</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={guardar} noValidate className="card card-body shadow-sm mb-4">
        <h6>{editandoId ? 'Editar categoría' : 'Nueva categoría'}</h6>
        <Campo id="nombre" label="Nombre" valor={nombre} onChange={(e) => setNombre(e.target.value)}
               onBlur={() => setTocado(true)} error={errorNombre} tocado={tocado} />
        <div>
          <button type="submit" className="btn btn-primary me-2">{editandoId ? 'Guardar cambios' : 'Crear'}</button>
          {editandoId && <button type="button" className="btn btn-outline-secondary" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>

      {cargando && <div className="spinner-border" role="status" />}
      <table className="table align-middle">
        <thead><tr><th style={{ width: 80 }}>ID</th><th>Nombre</th><th></th></tr></thead>
        <tbody>
          {categorias.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nombre}</td>
              <td className="text-end text-nowrap">
                <button className="btn btn-outline-primary btn-sm me-1" onClick={() => editar(c)}>Editar</button>
                <button className="btn btn-outline-danger btn-sm" onClick={() => eliminar(c)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}