import { Link, useSearchParams } from 'react-router-dom';

// Textos según el "motivo" con el que el backend redirige aquí.
const MENSAJES = {
  cancelado: 'Cancelaste el pago en Webpay.',
  rechazado: 'El banco rechazó el pago. Revisa los datos de tu tarjeta o prueba con otro medio de pago.',
  'tiempo-agotado': 'Se agotó el tiempo disponible para realizar el pago.',
  error: 'Ocurrió un error al confirmar el pago con Webpay.',
  invalido: 'No pudimos identificar el pago.',
};

export default function PagoFallido() {
  const [params] = useSearchParams();
  const motivo = params.get('motivo');

  return (
    <div className="container py-5" style={{ maxWidth: 640 }}>
      <div className="alert alert-danger">
        <h4 className="alert-heading">No se pudo realizar el pago</h4>
        <p className="mb-0">{MENSAJES[motivo] ?? 'El pago no se pudo completar.'}</p>
      </div>
      {/* El stock reservado ya se devolvió, y el carrito se mantiene para reintentar. */}
      <p>No se realizó ningún cobro. Tu carrito sigue guardado, así que puedes intentarlo de nuevo.</p>
      <Link to="/checkout" className="btn btn-primary me-2">Reintentar pago</Link>
      <Link to="/carrito" className="btn btn-outline-secondary">Volver al carrito</Link>
    </div>
  );
}