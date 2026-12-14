import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const NotificacionesContext = createContext(null);

const ESTILOS = {
  success: { titulo: '¡Todo listo!', icono: 'success' },
  danger: { titulo: 'Algo salió mal', icono: 'danger' },
  info: { titulo: 'Level Up', icono: 'info' },
};

function Notificacion({ id, mensaje, tipo, onDescartar }) {
  const estilo = ESTILOS[tipo];

  useEffect(() => {
    const timeout = window.setTimeout(() => onDescartar(id), 5000);
    return () => window.clearTimeout(timeout);
  }, [id, onDescartar]);

  return (
    <div
      className={`notificacion notificacion--${tipo}`}
      role={tipo === 'danger' ? 'alert' : 'status'}
      aria-live={tipo === 'danger' ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      <span className="notificacion__icono" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          {estilo.icono === 'success' && (
            <path d="m5 12.5 4.5 4.5L19 7" />
          )}
          {estilo.icono === 'danger' && (
            <>
              <path d="M12 3 2.8 19h18.4L12 3Z" />
              <path d="M12 9v4m0 3h.01" />
            </>
          )}
          {estilo.icono === 'info' && (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5m0-8h.01" />
            </>
          )}
        </svg>
      </span>
      <div className="notificacion__contenido">
        <strong className="notificacion__titulo">{estilo.titulo}</strong>
        <p className="notificacion__mensaje">{mensaje}</p>
      </div>
      <button
        type="button"
        className="notificacion__cerrar"
        aria-label="Cerrar notificación"
        onClick={() => onDescartar(id)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
      <span className="notificacion__progreso" aria-hidden="true" />
    </div>
  );
}

export function NotificacionesProvider({ children }) {
  const [notificaciones, setNotificaciones] = useState([]);
  const siguienteId = useRef(0);

  const notificar = useCallback((mensaje, tipo = 'info') => {
    setNotificaciones((actuales) => [
      ...actuales,
      { id: siguienteId.current++, mensaje, tipo: ESTILOS[tipo] ? tipo : 'info' },
    ]);
  }, []);

  const descartar = useCallback((id) => {
    setNotificaciones((actuales) => actuales.filter((notificacion) => notificacion.id !== id));
  }, []);

  return (
    <NotificacionesContext.Provider value={{ notificar }}>
      {children}
      <div
        className="notificaciones"
        aria-label="Notificaciones"
      >
        {notificaciones.map(({ id, mensaje, tipo }) => (
          <Notificacion
            key={id}
            id={id}
            mensaje={mensaje}
            tipo={tipo}
            onDescartar={descartar}
          />
        ))}
      </div>
    </NotificacionesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotificaciones() {
  const context = useContext(NotificacionesContext);
  if (!context) {
    throw new Error('useNotificaciones debe usarse dentro de NotificacionesProvider.');
  }
  return context;
}
