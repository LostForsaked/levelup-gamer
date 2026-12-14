import { describe, expect, it } from 'vitest';
import { validarCorreo, validarTexto } from './Validaciones';

describe('validarTexto', () => {
  it('accepts non-empty text within the maximum length', () => {
    expect(validarTexto(' Nombre ', 10)).toBe('');
  });

  it('rejects empty or overlong text', () => {
    expect(validarTexto('  ', 10)).toBe('Este campo es obligatorio');
    expect(validarTexto('demasiado largo', 5)).toBe('Máximo 5 caracteres');
  });
});


describe('validarCorreo', () => {
  it('accepts supported email domains and rejects unsupported ones', () => {
    expect(validarCorreo('jugador@gmail.com')).toBe('');
    expect(validarCorreo('jugador@example.com')).not.toBe('');
  });
});
