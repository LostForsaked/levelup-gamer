// Formato de pesos chilenos: $11.900
const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});
export const formatoCLP = (monto) => clp.format(monto);

// Imagen de reemplazo (SVG en línea) para productos sin imagen o con la ruta rota.
// Así la tienda se ve bien aunque todavía no estén las fotos en public/img.
export const IMAGEN_POR_DEFECTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
      '<rect width="100%" height="100%" fill="#e9ecef"/>' +
      '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" ' +
      'fill="#6c757d" font-family="sans-serif" font-size="22">Sin imagen</text></svg>'
  );

// Se usa en onError de <img>: si la imagen falla, se muestra la de reemplazo.
export function alFallar(evento) {
  evento.currentTarget.onerror = null; // evita un bucle si también fallara la de reemplazo
  evento.currentTarget.src = IMAGEN_POR_DEFECTO;
}

//El precio del catalogo ya incluye el iva
export function desgloseIva(total) {
  const neto = Math.round(total / 1.19);
  return { neto, iva: total - neto };
}

// Color de la etiqueta según el estado de la boleta.
export const claseEstado = (estado) =>
  ({
    PAGADA: 'bg-success',
    PENDIENTE: 'bg-warning text-dark',
    RECHAZADA: 'bg-danger',
    EXPIRADA: 'bg-secondary',
  }[estado] ?? 'bg-secondary');