// Un campo de formulario con su etiqueta y su mensaje de error en tiempo real.
// "tocado" evita mostrar errores antes de que el usuario haya pasado por el campo.
export default function Campo({
  id, label, tipo = 'text', valor, onChange, onBlur, error, tocado,
  placeholder, autoComplete, requerido = true, ...extra
}) {
  const clase = tocado ? (error ? 'is-invalid' : 'is-valid') : '';
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}{requerido && ' *'}
      </label>
      <input
        id={id}
        name={id}
        type={tipo}
        className={`form-control ${clase}`}
        value={valor}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        {...extra}
      />
      {tocado && error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}