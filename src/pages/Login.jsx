import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mensajeDeError } from '../api/api';
import Campo from '../components/Campo';
import { validarCorreo, validarPassword } from '../utils/Validaciones';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [valores, setValores] = useState({ correo: '', password: '' });
  const [tocados, setTocados] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Los errores se calculan en cada render: así la validación es en tiempo real.
  const errores = {
    correo: validarCorreo(valores.correo),
    password: validarPassword(valores.password),
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const cambiar = (e) => setValores({ ...valores, [e.target.name]: e.target.value });
  const tocar = (e) => setTocados({ ...tocados, [e.target.name]: true });

  const enviar = async (e) => {
    e.preventDefault();
    setTocados({ correo: true, password: true });
    if (hayErrores) return;

    setEnviando(true);
    setErrorApi('');
    try {
      // POST /auth/login. El token y el usuario quedan guardados por AuthContext.
      const usuario = await login(valores.correo.trim(), valores.password);

      // Cada rol aterriza en su vista.
      const rol = usuario.tipoUsuario.toUpperCase();
      const destino = rol === 'ADMINISTRADOR' ? '/admin' : rol === 'VENDEDOR' ? '/admin/productos' : '/';
      navigate(destino, { replace: true });
    } catch (error) {
      // 401 -> "Correo o contraseña incorrectos"; sin conexión -> mensaje genérico.
      setErrorApi(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 440 }}>
      <h2 className="mb-4 text-center">Inicio de sesión</h2>

      {/* Mensaje que llega desde el registro exitoso */}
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

      <p className="text-center mt-3">
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </div>
  );
}