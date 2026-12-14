import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import Campo from '../../components/Campo';
import { regiones } from '../../data/regiones';
import { validarCorreo, validarPassword, validarRun, validarTexto } from '../../utils/Validaciones';

// Los nombres coinciden con los valores del enum Rol del backend.
const TIPOS = ['Administrador', 'Vendedor', 'Cliente'];

const INICIAL = {
  run: '', nombre: '', apellidos: '', correo: '', password: '', fechaNacimiento: '',
  tipoUsuario: 'Cliente', region: '', comuna: '', direccion: '',
};

export default function AdminUsuarioForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();

  const [valores, setValores] = useState(INICIAL);
  const [tocados, setTocados] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(editando);

  // GET /usuarios/{id} -> precarga el formulario al editar
  useEffect(() => {
    if (!editando) return;
    api.get(`/usuarios/${id}`)
      .then(({ data: d }) => setValores({
        run: d.run ?? '', nombre: d.nombre, apellidos: d.apellidos, correo: d.correo,
        password: '', fechaNacimiento: d.fechaNacimiento ?? '', tipoUsuario: d.tipoUsuario,
        region: d.region ?? d.Region ?? '', comuna: d.comuna ?? '', direccion: d.direccion ?? '',
      }))
      .catch((e) => setErrorApi(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, [id, editando]);

  // Al editar, la contraseña solo se valida si se escribió una nueva.
  const errores = {
    run: validarRun(valores.run),
    nombre: validarTexto(valores.nombre, 50),
    apellidos: validarTexto(valores.apellidos, 100),
    correo: validarCorreo(valores.correo),
    password: editando && !valores.password ? '' : validarPassword(valores.password),
    direccion: validarTexto(valores.direccion, 300),
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const cambiar = (e) => {
    const { name, value } = e.target;
    // Al cambiar de región se limpia la comuna, porque las comunas dependen de la región.
    setValores({ ...valores, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) });
  };
  const tocar = (e) => setTocados({ ...tocados, [e.target.name]: true });

  const guardar = async (e) => {
    e.preventDefault();
    setTocados(Object.fromEntries(Object.keys(INICIAL).map((k) => [k, true])));
    if (hayErrores) return;

    const cuerpo = {
      run: valores.run.trim().toUpperCase(),
      nombre: valores.nombre.trim(),
      apellidos: valores.apellidos.trim(),
      correo: valores.correo.trim().toLowerCase(),
      // null = "no cambiar la contraseña" (el backend la conserva)
      password: valores.password || null,
      fechaNacimiento: valores.fechaNacimiento || null,
      tipoUsuario: valores.tipoUsuario,
      region: valores.region || null,
      comuna: valores.comuna || null,
      direccion: valores.direccion.trim(),
    };

    setEnviando(true);
    setErrorApi('');
    try {
      // PUT /usuarios/{id} al editar, POST /usuarios al crear. 409 = RUN o correo repetido.
      if (editando) await api.put(`/usuarios/${id}`, cuerpo);
      else await api.post('/usuarios', cuerpo);
      navigate('/admin/usuarios');
    } catch (error) {
      setErrorApi(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <div className="spinner-border" role="status" />;

  const hoy = new Date().toISOString().split('T')[0];
  const comunas = valores.region ? regiones[valores.region] ?? [] : [];

  return (
    <div style={{ maxWidth: 680 }}>
      <h2 className="mb-4">{editando ? 'Editar usuario' : 'Nuevo usuario'}</h2>
      {errorApi && <div className="alert alert-danger">{errorApi}</div>}

      <form onSubmit={guardar} noValidate>
        <div className="row">
          <div className="col-md-4">
            <Campo id="run" label="RUN (sin puntos ni guion)" valor={valores.run} onChange={cambiar}
                   onBlur={tocar} error={errores.run} tocado={tocados.run} />
          </div>
          <div className="col-md-4">
            <Campo id="nombre" label="Nombre" valor={valores.nombre} onChange={cambiar} onBlur={tocar}
                   error={errores.nombre} tocado={tocados.nombre} />
          </div>
          <div className="col-md-4">
            <Campo id="apellidos" label="Apellidos" valor={valores.apellidos} onChange={cambiar}
                   onBlur={tocar} error={errores.apellidos} tocado={tocados.apellidos} />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6">
            <Campo id="correo" label="Correo" tipo="email" valor={valores.correo} onChange={cambiar}
                   onBlur={tocar} error={errores.correo} tocado={tocados.correo} />
          </div>
          <div className="col-md-6">
            <Campo id="password" label={editando ? 'Nueva contraseña (opcional)' : 'Contraseña (4 a 10)'}
                   tipo="password" requerido={!editando} valor={valores.password} onChange={cambiar}
                   onBlur={tocar} error={errores.password} tocado={tocados.password}
                   autoComplete="new-password" />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6">
            <Campo id="fechaNacimiento" label="Fecha de nacimiento" tipo="date" requerido={false}
                   valor={valores.fechaNacimiento} onChange={cambiar} onBlur={tocar} max={hoy} />
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="tipoUsuario" className="form-label">Tipo de usuario *</label>
            <select id="tipoUsuario" name="tipoUsuario" className="form-select"
                    value={valores.tipoUsuario} onChange={cambiar}>
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="region" className="form-label">Región</label>
            <select id="region" name="region" className="form-select" value={valores.region} onChange={cambiar}>
              <option value="">Seleccione una región</option>
              {Object.keys(regiones).map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="comuna" className="form-label">Comuna</label>
            <select id="comuna" name="comuna" className="form-select" value={valores.comuna}
                    onChange={cambiar} disabled={!valores.region}>
              <option value="">Seleccione una comuna</option>
              {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <Campo id="direccion" label="Dirección" valor={valores.direccion} onChange={cambiar}
               onBlur={tocar} error={errores.direccion} tocado={tocados.direccion} />

        <button type="submit" className="btn btn-primary me-2" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar'}
        </button>
        <Link to="/admin/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
      </form>
    </div>
  );
}