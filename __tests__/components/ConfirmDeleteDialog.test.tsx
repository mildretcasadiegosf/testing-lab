import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ConfirmDeleteDialog } from '../../src/components/ConfirmDeleteDialog';

// Se usan funciones mockeadas para verificar que el diálogo interactúe correctamente con los callbacks de confirmación y cancelación.
const mockOnConfirm = jest.fn();
const mockOnCancel = jest.fn();

describe('ConfirmDeleteDialog', () => {
  it('muestra el texto "Eliminar tarea" cuando el diálogo está visible', async () => {
    await render(
        <ConfirmDeleteDialog visible taskTitle="Estudiar" onConfirm={mockOnConfirm} onCancel={mockOnCancel} />
    );
    expect(screen.getByText('Eliminar tarea')).toBeTruthy();
  });

  it('muestra el texto "¿Seguro que quieres eliminar `Cocinar`?" cuando el diálogo está visible', async () => {
    await render(
        <ConfirmDeleteDialog visible taskTitle="Cocinar" onConfirm={mockOnConfirm} onCancel={mockOnCancel} />
    );
    expect(screen.getByText(`¿Seguro que quieres eliminar "Cocinar"? Esta acción no se puede deshacer.`)).toBeTruthy();
  });

  it('llama a onConfirm al presionar "Eliminar"', async () => {
    const onConfirm = jest.fn();
    await render(
        <ConfirmDeleteDialog visible taskTitle="Estudiar" onConfirm={onConfirm} onCancel={mockOnCancel} />
    );
    await fireEvent.press(screen.getByLabelText('Confirmar eliminación'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('llama a onCancel al presionar "Cancelar"', async () => {
    const onCancel = jest.fn();
    await render(
        <ConfirmDeleteDialog visible taskTitle="Estudiar" onConfirm={mockOnConfirm} onCancel={onCancel} />
    );
    await fireEvent.press(screen.getByLabelText('Cancelar'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});