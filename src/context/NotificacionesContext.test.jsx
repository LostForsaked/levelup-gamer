// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificacionesProvider, useNotificaciones } from './NotificacionesContext';

function DisparadorNotificacion() {
  const { notificar } = useNotificaciones();

  return (
    <button type="button" onClick={() => notificar('Guardado correctamente.', 'success')}>
      Mostrar notificación
    </button>
  );
}

function renderProvider() {
  return render(
    <NotificacionesProvider>
      <DisparadorNotificacion />
    </NotificacionesProvider>,
  );
}

describe('NotificacionesProvider', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders a success toast and allows dismissing it', () => {
    renderProvider();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar notificación' }));

    expect(screen.getByRole('status').textContent).toContain('¡Todo listo!');
    expect(screen.getByRole('status').textContent).toContain('Guardado correctamente.');

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar notificación' }));

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('automatically dismisses a toast after five seconds', () => {
    vi.useFakeTimers();
    renderProvider();
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar notificación' }));

    expect(screen.getByRole('status')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.queryByRole('status')).toBeNull();
  });
});
