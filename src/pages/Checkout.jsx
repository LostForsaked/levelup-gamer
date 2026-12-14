import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import api, { mensajeDeError } from '../api/api';
import Campo from '../components/Campo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatoCLP } from '../utils/formato';
import { validarCorreo, validarTexto } from '../utils/Validaciones';
import { irAWebpay } from '../utils/webpay';

export default function Checkout() {
  const { items, total } = useCart();
  const { usuario } = useAuth();

  // Con sesión iniciada, los datos se rellenan automáticamente.
  const [valores, setValores] = useState({
    nombreCliente: usuario ? `${usuario.nombre} ${usuario.apellidos ?? ''}`.trim() : '',
    correoCliente: usuario?.correo ?? '',
    direccionEnvio: usuario?.direccion ?? '',
  });
  const [tocados, setTocados] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  // No tiene sentido pagar un carrito vacío.
  if (items.length === 0) return <Navigate to="/carrito" replace />;

  const errores = {
    nombreCliente: validarTexto(valores.nombreCliente, 100),
    correoCliente: validarCorreo(valores.correoCliente),
    direccionEnvio: validarTexto(valores.direccionEnvio, 300),
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const cambiar = (e) => setValores({ ...valores, [e.target.name]: e.target.value });
  const tocar = (e) => setTocados({ ...tocados, [e.target.name]: true });

  const pagar = async (e) => {
    e.preventDefault();
    setTocados({ nombreCliente: true, correoCliente: true, direccionEnvio: true });
    if (hayErrores) return;

    setEnviando(true);
    setErrorApi('');
    try {
      // POST /pagos/webpay/iniciar: el backend valida el stock, reserva las unidades,
      // crea la boleta PENDIENTE y devuelve la URL y el token de Webpay.
      // Solo se envían ids y cantidades: los precios los calcula el backend.
      const { data } = await api.post('/pagos/webpay/iniciar', {
        nombreCliente: valores.nombreCliente.trim(),
        correoCliente: valores.correoCliente.trim().toLowerCase(),
        direccionEnvio: valores.direccionEnvio.trim(),
        items: items.map((i) => ({ idProducto: i.id, cantidad: i.cantidad })),
      });
      // El navegador sale hacia Webpay. El carrito NO se vacía todavía: solo se vacía
      // cuando el pago queda confirmado (página "compra exitosa").
      irAWebpay(data.url, data.token);
    } catch (error) {
      // 409: stock insuficiente. 404: un producto ya no existe. 400: datos inválidos.
      setErrorApi(mensajeDeError(error));
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5">
      <h2 className="mb-4">Checkout</h2>

      <div className="row g-4">
        <div className="col-lg-7">
          {errorApi && <div className="alert alert-danger">{errorApi}</div>}

          <form onSubmit={pagar} noValidate>
            <h5 className="mb-3">Datos de envío</h5>
            <Campo id="nombreCliente" label="Nombre completo" valor={valores.nombreCliente}
                   onChange={cambiar} onBlur={tocar} error={errores.nombreCliente}
                   tocado={tocados.nombreCliente} />
            <Campo id="correoCliente" label="Correo (aquí llegará la confirmación)" tipo="email"
                   valor={valores.correoCliente} onChange={cambiar} onBlur={tocar}
                   error={errores.correoCliente} tocado={tocados.correoCliente} />
            <Campo id="direccionEnvio" label="Dirección de envío" valor={valores.direccionEnvio}
                   onChange={cambiar} onBlur={tocar} error={errores.direccionEnvio}
                   tocado={tocados.direccionEnvio} />

            <button type="submit" className="btn btn-success btn-lg w-100" disabled={enviando}>
              {enviando ? 'Redirigiendo a Webpay...' : `Pagar ${formatoCLP(total)} con Webpay`}
            </button>
            <p className="text-muted small mt-2">
              Serás redirigido a Webpay (ambiente de pruebas de Transbank).
              Tarjeta de prueba: Visa 4051 8856 0044 6623, CVV 123.
            </p>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Tu pedido</h5>
              <ul className="list-group list-group-flush mb-3">
                {items.map((i) => (
                  <li key={i.id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{i.nombre} × {i.cantidad}</span>
                    <span>{formatoCLP(i.precio * i.cantidad)}</span>
                  </li>
                ))}
              </ul>
              <div className="d-flex justify-content-between fs-5 fw-bold">
                <span>Total</span><span>{formatoCLP(total)}</span>
              </div>
              <p className="text-muted small mb-0">IVA incluido.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}