import axios from 'axios';

// Dirección del backend de IntelliJ. Si cambia el puerto, solo se cambia aquí.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1',
});

// Antes de cada petición: si hay sesión, se envía el token JWT en la cabecera.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el backend responde 401 con una sesión guardada, el token venció: se cierra la sesión.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esDeLogin = error.config?.url?.includes('/auth/');
    if (error.response?.status === 401 && localStorage.getItem('token') && !esDeLogin) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Convierte un error de la API en un texto para mostrar al usuario.
// El backend responde { status, mensaje } y, en validaciones, { errores: { campo: "mensaje" } }.
export function mensajeDeError(error) {
  const datos = error.response?.data;
  if (datos?.errores) return Object.values(datos.errores).join('. ');
  return datos?.mensaje ?? 'No se pudo conectar con el servidor';
}

export default api;