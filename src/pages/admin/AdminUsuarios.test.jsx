// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AdminUsuarios from './AdminUsuarios';

const { apiMock, authMock, notificarMock } = vi.hoisted(() => ({
  apiMock: { get: vi.fn(), delete: vi.fn() },
  authMock: vi.fn(),
  notificarMock: vi.fn(),
}));

vi.mock('../../api/api', () => ({
  default: apiMock,
  mensajeDeError: (error) => error.message,
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: authMock,
}));

vi.mock('../../context/NotificacionesContext', () => ({
  useNotificaciones: () => ({ notificar: notificarMock }),
}));

const usuario = {
  id: 1,
  nombre: 'Ruben',
  apellidos: 'Gamer',
  correo: 'ruben@example.com',
  run: '12345678-9',
  tipoUsuario: 'CLIENTE',
};

function renderUsuarios() {
  return render(
    <MemoryRouter>
      <AdminUsuarios />
    </MemoryRouter>,
  );
}

async function abrirConfirmacion() {
  await screen.findByText('ruben@example.com');
  fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
  return screen.findByRole('alertdialog');
}

describe('AdminUsuarios deletion flow', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.get.mockResolvedValue({ data: [usuario] });
    apiMock.delete.mockResolvedValue({});
    authMock.mockReturnValue({ usuario: { id: 99 } });
  });

  it('asks for confirmation before deleting', async () => {
    renderUsuarios();

    const dialog = await abrirConfirmacion();

    expect(dialog.textContent).toContain('Ruben Gamer');
    expect(apiMock.delete).not.toHaveBeenCalled();
  });

  it('cancels without deleting or notifying', async () => {
    renderUsuarios();
    await abrirConfirmacion();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(apiMock.delete).not.toHaveBeenCalled();
    expect(notificarMock).not.toHaveBeenCalled();
  });

  it('removes the user and shows a success notification after deletion', async () => {
    renderUsuarios();
    await abrirConfirmacion();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }));

    await waitFor(() => {
      expect(apiMock.delete).toHaveBeenCalledWith('/usuarios/1');
      expect(notificarMock).toHaveBeenCalledWith('Ruben Gamer fue eliminado.', 'success');
    });
    expect(screen.queryByText('ruben@example.com')).toBeNull();
  });

  it('keeps the user and shows an error notification when deletion fails', async () => {
    apiMock.delete.mockRejectedValue(new Error('El usuario tiene compras.'));
    renderUsuarios();
    await abrirConfirmacion();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }));

    await waitFor(() => {
      expect(notificarMock).toHaveBeenCalledWith('El usuario tiene compras.', 'danger');
    });
    expect(screen.getByText('ruben@example.com')).not.toBeNull();
  });

  it('prevents an administrator from deleting their own account', async () => {
    authMock.mockReturnValue({ usuario: { id: usuario.id } });
    renderUsuarios();

    const deleteButton = await screen.findByRole('button', { name: 'Eliminar' });

    expect(deleteButton.disabled).toBe(true);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});
