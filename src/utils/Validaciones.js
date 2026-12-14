// solo estos dominios de correo.
const CORREO_REGEX = /^[\w.+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/;

export function validarCorreo(valor) {
  const v = valor.trim();
  if (!v) return 'El correo es obligatorio';
  if (v.length > 100) return 'El correo no puede superar los 100 caracteres';
  if (!CORREO_REGEX.test(v)) return 'Solo correos @duoc.cl, @profesor.duoc.cl o @gmail.com';
  return '';
}

export function validarPassword(valor) {
  if (!valor) return 'La contraseña es obligatoria';
  if (valor.length < 4 || valor.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres';
  return '';
}

// Texto obligatorio con largo máximo (nombre, apellidos, dirección...).
export function validarTexto(valor, max) {
  const v = valor.trim();
  if (!v) return 'Este campo es obligatorio';
  if (v.length > max) return `Máximo ${max} caracteres`;
  return '';
}

// Algoritmo módulo 11 del dígito verificador del RUN (igual que en el backend).
function digitoVerificadorCorrecto(run) {
  const cuerpo = run.slice(0, -1);
  const dv = run.slice(-1);
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return dv === esperado;
}

export function validarRun(valor) {
  const v = valor.trim().toUpperCase();
  if (!v) return 'El RUN es obligatorio';
  if (!/^\d{6,8}[0-9K]$/.test(v)) return 'Sin puntos ni guion, de 7 a 9 caracteres (ej: 123456785)';
  if (!digitoVerificadorCorrecto(v)) return 'El RUN no es válido (revise el dígito verificador)';
  return '';
}

// Precio: obligatorio, número mayor o igual a 0 (0 = producto FREE). Acepta decimales.
export function validarPrecio(valor) {
  if (String(valor).trim() === '') return 'El precio es obligatorio';
  const n = Number(valor);
  if (Number.isNaN(n)) return 'Debe ser un número';
  if (n < 0) return 'El precio no puede ser negativo';
  return '';
}

// Entero mayor o igual a 0. Si no es requerido, acepta vacío (ej: stock crítico).
export function validarEntero(valor, requerido = true) {
  const v = String(valor).trim();
  if (v === '') return requerido ? 'Este campo es obligatorio' : '';
  if (!/^\d+$/.test(v)) return 'Debe ser un número entero mayor o igual a 0';
  return '';
}

// Texto opcional con largo máximo (ej: descripción).
export function validarOpcional(valor, max) {
  return valor.length > max ? `Máximo ${max} caracteres` : '';
}