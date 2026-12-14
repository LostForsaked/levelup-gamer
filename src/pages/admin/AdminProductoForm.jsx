import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeDeError } from '../../api/api';
import Campo from '../../components/Campo';
import { validarEntero, validarOpcional, validarPrecio, validarTexto } from '../../utils/Validaciones';

const INICIAL = {
  codigo: '', nombre: '', descripcion: '', precio: '', stock: '', stockCritico: '',
  idCategoria: '', plataforma: '', imagen: '', enOferta: false,
};

export default function AdminProductoForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();

  const [valores, setValores] = useState(INICIAL);
  const [categorias, setCategorias] = useState([]);
  const [tocados, setTocados] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(editando);

  useEffect(() => {
    // GET /categorias -> opciones del select
    api.get('/categorias').then(({ data }) => setCategorias(data)).catch((e) => setErrorApi(mensajeDeError(e)));

    // GET /productos/{id} -> precarga el formulario al editar
    if (editando) {
      api.get(`/productos/${id}`)
        .then(({ data: d }) => setValores({
          codigo: d.codigo, nombre: d.nombre, descripcion: d.descripcion ?? '',
          precio: String(d.precio), stock: String(d.stock),
          stockCritico: d.stockCritico == null ? '' : String(d.stockCritico),
          idCategoria: String(d.idCategoria), plataforma: d.plataforma ?? '',
          imagen: d.imagen ?? '', enOferta: Boolean(d.enOferta),
        }))
        .catch((e) => setErrorApi(mensajeDeError(e)))
        .finally(() => setCargando(false));
    }
  }, [id, editando]);

//Reglas en tiempo real
  const errores = {
    codigo: !valores.codigo.trim() ? 'El código es obligatorio'
      : valores.codigo.trim().length < 3 ? 'Mínimo 3 caracteres' : '',
    nombre: validarTexto(valores.nombre, 100),
    descripcion: validarOpcional(valores.descripcion, 500),
    precio: validarPrecio(valores.precio),
    stock: validarEntero(valores.stock, true),
    stockCritico: validarEntero(valores.stockCritico, false),
    idCategoria: valores.idCategoria ? '' : 'Seleccione una categoría',
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setValores({ ...valores, [name]: type === 'checkbox' ? checked : value });
  };
  const tocar = (e) => setTocados({ ...tocados, [e.target.name]: true });

  const guardar = async (e) => {
    e.preventDefault();
    setTocados(Object.fromEntries(Object.keys(INICIAL).map((k) => [k, true])));
    if (hayErrores) return;

    const cuerpo = {
      codigo: valores.codigo.trim(),
      nombre: valores.nombre.trim(),
      descripcion: valores.descripcion.trim() || null,
      precio: Number(valores.precio),
      stock: Number(valores.stock),
      stockCritico: valores.stockCritico === '' ? null : Number(valores.stockCritico),
      imagen: valores.imagen.trim() || null,
      plataforma: valores.plataforma.trim() || null,
      enOferta: valores.enOferta,
      idCategoria: Number(valores.idCategoria),
    };

    setEnviando(true);
    setErrorApi('');
    try {
      // PUT /productos/{id} al editar, POST /productos al crear. 409 = código repetido.
      if (editando) await api.put(`/productos/${id}`, cuerpo);
      else await api.post('/productos', cuerpo);
      navigate('/admin/productos');
    } catch (error) {
      setErrorApi(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <div className="spinner-border" role="status" />;

  return (
    <div style={{ maxWidth: 680 }}>
      <h2 className="mb-4">{editando ? 'Editar producto' : 'Nuevo producto'}</h2>
      {errorApi && <div className="alert alert-danger">{errorApi}</div>}

      <form onSubmit={guardar} noValidate>
        <div className="row">
          <div className="col-md-4">
            <Campo id="codigo" label="Código" valor={valores.codigo} onChange={cambiar} onBlur={tocar}
                   error={errores.codigo} tocado={tocados.codigo} />
          </div>
          <div className="col-md-8">
            <Campo id="nombre" label="Nombre" valor={valores.nombre} onChange={cambiar} onBlur={tocar}
                   error={errores.nombre} tocado={tocados.nombre} />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="descripcion" className="form-label">Descripción (máx. 500)</label>
          <textarea id="descripcion" name="descripcion" rows="3"
                    className={`form-control ${tocados.descripcion ? (errores.descripcion ? 'is-invalid' : 'is-valid') : ''}`}
                    value={valores.descripcion} onChange={cambiar} onBlur={tocar} />
          {tocados.descripcion && errores.descripcion && <div className="invalid-feedback">{errores.descripcion}</div>}
        </div>

        <div className="row">
          <div className="col-md-4">
            <Campo id="precio" label="Precio" tipo="number" min="0" step="any" valor={valores.precio}
                   onChange={cambiar} onBlur={tocar} error={errores.precio} tocado={tocados.precio} />
          </div>
          <div className="col-md-4">
            <Campo id="stock" label="Stock" tipo="number" min="0" step="1" valor={valores.stock}
                   onChange={cambiar} onBlur={tocar} error={errores.stock} tocado={tocados.stock} />
          </div>
          <div className="col-md-4">
            <Campo id="stockCritico" label="Stock crítico" tipo="number" min="0" step="1" requerido={false}
                   valor={valores.stockCritico} onChange={cambiar} onBlur={tocar}
                   error={errores.stockCritico} tocado={tocados.stockCritico} />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label htmlFor="idCategoria" className="form-label">Categoría *</label>
            <select id="idCategoria" name="idCategoria"
                    className={`form-select ${tocados.idCategoria ? (errores.idCategoria ? 'is-invalid' : 'is-valid') : ''}`}
                    value={valores.idCategoria} onChange={cambiar} onBlur={tocar}>
              <option value="">Seleccione una categoría</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            {tocados.idCategoria && errores.idCategoria && <div className="invalid-feedback">{errores.idCategoria}</div>}
          </div>
          <div className="col-md-6">
            <Campo id="plataforma" label="Plataforma" requerido={false} valor={valores.plataforma}
                   onChange={cambiar} onBlur={tocar} placeholder="PC, PlayStation 5, Xbox..." />
          </div>
        </div>

        <Campo id="imagen" label="Imagen (ruta o URL)" requerido={false} valor={valores.imagen}
               onChange={cambiar} onBlur={tocar} placeholder="/img/vj001.jpg" />

        <div className="form-check mb-4">
          <input id="enOferta" name="enOferta" type="checkbox" className="form-check-input"
                 checked={valores.enOferta} onChange={cambiar} />
          <label htmlFor="enOferta" className="form-check-label">Mostrar en Ofertas</label>
        </div>

        <button type="submit" className="btn btn-primary me-2" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar'}
        </button>
        <Link to="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
      </form>
    </div>
  );
}