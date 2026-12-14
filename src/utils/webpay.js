// Envía al cliente a la pantalla de pago de Webpay.
// Webpay exige un formulario POST con el token en un campo llamado "token_ws",
// por eso se arma y se envía un formulario invisible.
export function irAWebpay(url, token) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = url;

  const campo = document.createElement('input');
  campo.type = 'hidden';
  campo.name = 'token_ws';
  campo.value = token;

  form.appendChild(campo);
  document.body.appendChild(form);
  form.submit();
}