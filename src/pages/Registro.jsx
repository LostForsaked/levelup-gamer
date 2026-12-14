import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { mensajeDeError } from '../api/api';
import Campo from '../components/Campo';
import { regiones } from '../data/regiones';
import { validarCorreo, validarPassword, validarRun, validarTexto } from '../utils/Validaciones';

const INICIAL = {
  run: '', nombre: '', apellidos: '', correo: '', password: '', confirmar: '',
  fechaNacimiento: '', region: '', comuna: '', direccion: '',
};

export default function Registro() {
  const navigate = useNavigate();
  const [valores, setValores] = useState(INICIAL);
  const [tocados, setTocados] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Validaciones calculadas en cada render (tiempo real).
  const errores = {
    run: validarRun(valores.run),
    nombre: validarTexto(valores.nombre, 50),
    apellidos: validarTexto(valores.apellidos, 100),
    correo: validarCorreo(valores.correo),
    password: validarPassword(valores.password),
    confirmar: !valores.confirmar ? 'Repite la contraseña'
      : valores.confirmar !== valores.password ? 'Las contraseñas no coinciden' : '',
    direccion: validarTexto(valores.direccion, 300),
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const cambiar = (e) => {
    const { name, value } = e.target;
    // Al cambiar de región, la comuna elegida ya no corresponde: se limpia.
    setValores({ ...valores, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) });
  };
  const tocar = (e) => setTocados({ ...tocados, [e.target.name]: true });

  const enviar = async (e) => {
    e.preventDefault();
    // Marca todos los campos como tocados para mostrar todos los errores pendientes.
    setTocados(Object.fromEntries(Object.keys(INICIAL).map((k) => [k, true])));
    if (hayErrores) return;

    setEnviando(true);
    setErrorApi('');
    try {
      // POST /usuarios/registro. El rol siempre queda como Cliente (lo define el backend).
      await api.post('/usuarios/registro', {
        run: valores.run.trim().toUpperCase(),
        nombre: valores.nombre.trim(),
        apellidos: valores.apellidos.trim(),
        correo: valores.correo.trim().toLowerCase(),
        password: valores.password,
        fechaNacimiento: valores.fechaNacimiento || null,
        region: valores.region || null,
        comuna: valores.comuna || null,
        direccion: valores.direccion.trim(),
      });
      navigate('/login', { state: { registrado: true } });
    } catch (error) {
      // 409: RUN o correo repetido. 400: algún dato no cumple las validaciones del backend.
      setErrorApi(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const hoy = new Date().toISOString().split('T')[0];
  const comunas = valores.region ? regiones[valores.region] : [];

  return (
    <div className="container py-5" style={{ maxWidth: 560 }}>
      <h2 className="mb-4 text-center">Registro de usuario</h2>
      {errorApi && <div className="alert alert-danger">{errorApi}</div>}

      <form onSubmit={enviar} noValidate>
        <Campo id="run" label="RUN (sin puntos ni guion)" valor={valores.run} onChange={cambiar}
               onBlur={tocar} error={errores.run} tocado={tocados.run} placeholder="123456785" />
        <div className="row">
          <div className="col-md-6">
            <Campo id="nombre" label="Nombre" valor={valores.nombre} onChange={cambiar}
                   onBlur={tocar} error={errores.nombre} tocado={tocados.nombre} />
          </div>
          <div className="col-md-6">
            <Campo id="apellidos" label="Apellidos" valor={valores.apellidos} onChange={cambiar}
                   onBlur={tocar} error={errores.apellidos} tocado={tocados.apellidos} />
          </div>
        </div>
        <Campo id="correo" label="Correo" tipo="email" valor={valores.correo} onChange={cambiar}
               onBlur={tocar} error={errores.correo} tocado={tocados.correo} autoComplete="email" />
        <div className="row">
          <div className="col-md-6">
            <Campo id="password" label="Contraseña (4 a 10 caracteres)" tipo="password"
                   valor={valores.password} onChange={cambiar} onBlur={tocar}
                   error={errores.password} tocado={tocados.password} autoComplete="new-password" />
          </div>
          <div className="col-md-6">
            <Campo id="confirmar" label="Repetir contraseña" tipo="password"
                   valor={valores.confirmar} onChange={cambiar} onBlur={tocar}
                   error={errores.confirmar} tocado={tocados.confirmar} autoComplete="new-password" />
          </div>
        </div>
        <Campo id="fechaNacimiento" label="Fecha de nacimiento" tipo="date" requerido={false}
               valor={valores.fechaNacimiento} onChange={cambiar} onBlur={tocar} max={hoy} />

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="region" className="form-label">Región</label>
            <select id="region" name="region" className="form-select"
                    value={valores.region} onChange={cambiar}>
              <option value="">Seleccione una región</option>
              {Object.keys(regiones).map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label htmlFor="comuna" className="form-label">Comuna</label>
            {/* Se habilita al elegir una región y muestra solo las comunas de esa región */}
            <select id="comuna" name="comuna" className="form-select" value={valores.comuna}
                    onChange={cambiar} disabled={!valores.region}>
              <option value="">Seleccione una comuna</option>
              {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <Campo id="direccion" label="Dirección" valor={valores.direccion} onChange={cambiar}
               onBlur={tocar} error={errores.direccion} tocado={tocados.direccion} />

        <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
          {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </form>

      <p className="text-center mt-3">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </div>
  );
}