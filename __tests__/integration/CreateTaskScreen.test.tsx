import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CreateTaskScreen } from '../../src/screens/CreateTaskScreen';
import * as taskService from '../../src/services/taskService';

// Se mockea el servicio de tareas para desacoplar la UI de la implementación del servicio y probar el manejo de estados de éxito/error de forma controlada.
jest.mock('../../src/services/taskService');
const mockedCreateTask = taskService.createTask as jest.MockedFunction<typeof taskService.createTask>;

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const renderScreen = () =>
    render(
        <SafeAreaProvider initialMetrics={metrics}>
          <CreateTaskScreen />
        </SafeAreaProvider>
    );

describe('CreateTaskScreen - Integración', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('crea una tarea exitosamente y muestra confirmación', async () => {
    mockedCreateTask.mockResolvedValueOnce({ id: '1', title: 'Estudiar pruebas de integración', status: 'pending' });
    await renderScreen();

    await fireEvent.changeText(
        screen.getByPlaceholderText('Escribe el título de la tarea'),
        'Estudiar pruebas de integración'
    );
    await fireEvent.press(screen.getByText('Guardar'));

    await waitFor(() => {
      expect(screen.getByText('Tarea creada exitosamente')).toBeTruthy();
    });
  });

  it('1. muestra un mensaje de error cuando falla la creación de la tarea', async () => {
    // Simulamos un fallo en el servicio
    mockedCreateTask.mockRejectedValueOnce(new Error('Error de red'));
    await renderScreen();

    // Interactuamos con el formulario usando queries accesibles
    await fireEvent.changeText(
        screen.getByPlaceholderText('Escribe el título de la tarea'),
        'Tarea fallida'
    );
    await fireEvent.press(screen.getByText('Guardar'));

    // Verificamos el estado condicional de error
    await waitFor(() => {
      expect(screen.getByText('Error al crear la tarea')).toBeTruthy();
    });
  });

  it('2. abre el diálogo de confirmación al intentar eliminar una tarea', async () => {
    // Mock exitoso para tener una tarea en la lista
    mockedCreateTask.mockResolvedValueOnce({ id: '1', title: 'Tarea a eliminar', status: 'pending' as const });
    await renderScreen();

    // Crear la tarea primero
    await fireEvent.changeText(screen.getByPlaceholderText('Escribe el título de la tarea'), 'Tarea a eliminar');
    await fireEvent.press(screen.getByText('Guardar'));

    // Buscar y presionar el botón de eliminar usando su etiqueta accesible
    const deleteButton = await screen.findByLabelText('Eliminar tarea Tarea a eliminar');
    await fireEvent.press(deleteButton);

    // Verificar que el diálogo Modal de confirmación está visible
    expect(screen.getByText('Eliminar tarea')).toBeTruthy();
    expect(screen.getByText(/¿Seguro que quieres eliminar "Tarea a eliminar"?/)).toBeTruthy();
  });

  it('3. cierra el diálogo sin eliminar la tarea al presionar cancelar', async () => {
    mockedCreateTask.mockResolvedValueOnce({ id: '1', title: 'Tarea persistente', status: 'pending' as const });
    await renderScreen();

    await fireEvent.changeText(screen.getByPlaceholderText('Escribe el título de la tarea'), 'Tarea persistente');
    await fireEvent.press(screen.getByText('Guardar'));

    const deleteButton = await screen.findByLabelText('Eliminar tarea Tarea persistente');
    await fireEvent.press(deleteButton);

    // Presionar el botón de cancelar dentro del diálogo
    await fireEvent.press(screen.getByLabelText('Cancelar'));

    // Verificar que el diálogo desapareció (estado condicional invisible)
    await waitFor(() => {
      expect(screen.queryByText('Eliminar tarea')).toBeNull();
    });

    // Verificar que la tarea sigue presente en la lista
    expect(screen.getByText('Tarea persistente')).toBeTruthy();
  });

  it('4. elimina la tarea correctamente al confirmar en el diálogo', async () => {
    mockedCreateTask.mockResolvedValueOnce({ id: '1', title: 'Tarea efímera', status: 'pending' as const });
    await renderScreen();

    await fireEvent.changeText(screen.getByPlaceholderText('Escribe el título de la tarea'), 'Tarea efímera');
    await fireEvent.press(screen.getByText('Guardar'));

    const deleteButton = await screen.findByLabelText('Eliminar tarea Tarea efímera');
    await fireEvent.press(deleteButton);

    // Confirmar eliminación en el diálogo usando etiqueta accesible
    await fireEvent.press(screen.getByLabelText('Confirmar eliminación'));

    // Verificar que la tarea ya no está en el DOM (estado actualizado)
    await waitFor(() => {
      expect(screen.queryByText('Tarea efímera')).toBeNull();
    });
  });
});