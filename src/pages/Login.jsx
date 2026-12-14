import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { mensajeDeError } from '../api/api';
import Campo from '../components/Campo';
import { validarCorreo, validarPassword } from '../utils/validaciones';

export default function Login() {
  const { login, loginConGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [valores, setValores] = useState({ correo: '', password: '' });
  const [tocados, setTocados] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  const errores = {
    correo: validarCorreo(valores.correo),
    password: validarPassword(valores.password),
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const cambiar = (e) => setValores({ ...valores, [e.target.name]: e.target.value });
  const tocar = (e) => setTocados({ ...tocados, [e.target.name]: true });

  // Cada rol aterriza en su vista.
  const irAlInicio = (usuario) => {
    const rol = usuario.tipoUsuario.toUpperCase();
    const destino = rol === 'ADMINISTRADOR' ? '/admin' : rol === 'VENDEDOR' ? '/admin/productos' : '/';
    navigate(destino, { replace: true });
  };

  const enviar = async (e) => {
    e.preventDefault();
    setTocados({ correo: true, password: true });
    if (hayErrores) return;

    setEnviando(true);
    setErrorApi('');
    try {
      // POST /auth/login
      irAlInicio(await login(valores.correo.trim(), valores.password));
    } catch (error) {
      setErrorApi(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  // Google entrega "credential" (el ID token) y se lo enviamos al backend: POST /auth/google.
  // 401 = token inválido; 409 = correo no permitido o cuenta de personal (solo con contraseña).
  const alEntrarConGoogle = async (respuesta) => {
    setErrorApi('');
    try {
      irAlInicio(await loginConGoogle(respuesta.credential));
    } catch (error) {
      setErrorApi(mensajeDeError(error));
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 440 }}>
      <h2 className="mb-4 text-center">Inicio de sesión</h2>

      {location.state?.registrado && (
        <div className="alert alert-success">Cuenta creada. Ya puedes iniciar sesión.</div>
      )}
      {errorApi && <div className="alert alert-danger">{errorApi}</div>}

      <form onSubmit={enviar} noValidate>
        <Campo id="correo" label="Correo" tipo="email" valor={valores.correo}
               onChange={cambiar} onBlur={tocar} error={errores.correo} tocado={tocados.correo}
               autoComplete="email" />
        <Campo id="password" label="Contraseña" tipo="password" valor={valores.password}
               onChange={cambiar} onBlur={tocar} error={errores.password} tocado={tocados.password}
               autoComplete="current-password" />

        <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
          {enviando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <div className="text-center text-muted my-3">o</div>
      <div className="d-flex justify-content-center">
        <GoogleLogin onSuccess={alEntrarConGoogle}
                     onError={() => setErrorApi('No se pudo iniciar sesión con Google')} />
      </div>

      <p className="text-center mt-3">
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </div>
  );
}