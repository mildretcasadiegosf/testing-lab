import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { TaskList } from '../../src/components/TaskList';

const mockTask = { id: '1', title: 'Tarea 1', status: 'pending' as const };
const anotherTask = { id: '2', title: 'Tarea 2', status: 'completed' as const };

describe('TaskList', () => {
  it('muestra un mensaje cuando la lista está vacía', async () => {
    await render(<TaskList tasks={[]} />);
    expect(screen.getByText('No hay tareas aún')).toBeTruthy();
  });

  it('no muestra el mensaje de lista vacía cuando hay tareas', async () => {
    await render(<TaskList tasks={[mockTask]} />);
    expect(screen.queryByText('No hay tareas aún')).toBeNull();
  });

  it('muestra el contador de tareas correctamente', async () => {
    await render(<TaskList tasks={[mockTask, anotherTask]} />);
    expect(screen.getByText('2 tareas')).toBeTruthy();
  });

  it('maneja correctamente el caso donde onDelete no es proporcionado (función por defecto)', async () => {
    const mockTask = { id: '1', title: 'Tarea de prueba', status: 'pending' as const };

    // Renderizamos el componente sin la prop opcional onDelete
    await render(<TaskList tasks={[mockTask]} />);

    // Obtenemos el botón de eliminar usando una consulta accesible
    const deleteButton = screen.getByLabelText('Eliminar tarea Tarea de prueba');

    // Simulamos la interacción
    // Esto verifica que la función por defecto onDelete = () => {} se ejecute sin errores
    await fireEvent.press(deleteButton);

    expect(deleteButton).toBeTruthy();
  });

  it('muestra el texto correcto para una sola tarea (singular)', async () => {
    const mockTask = { id: '1', title: 'Única tarea', status: 'pending' as const };
    await render(<TaskList tasks={[mockTask]} />);

    // Verificamos el estado condicional del contador en singular
    expect(screen.getByText('1 tarea')).toBeTruthy();
  });

  it('llama a onDelete con el id correcto al presionar el botón de eliminar', async () => {
    const mockTask = { id: '42', title: 'Lavar el carro', status: 'pending' as const };
    const onDelete = jest.fn();

    await render(<TaskList tasks={[mockTask]} onDelete={onDelete} />);

    const deleteButton = screen.getByLabelText('Eliminar tarea Lavar el carro');
    await fireEvent.press(deleteButton);

    // Verifica que se llamó exactamente una vez y con el id correcto de la tarea.
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith('42');
  });

  it('muestra correctamente el estado visual de una tarea completada', async () => {
    const completedTask = { id: '1', title: 'Enviar informe', status: 'completed' as const };

    await render(<TaskList tasks={[completedTask]} />);

    // Verifica que el título de la tarea se muestre en pantalla.
    expect(screen.getByText('Enviar informe')).toBeTruthy();
    // Verifica el texto exacto de estado, incluyendo el símbolo de check.
    expect(screen.getByText('✓ Completada')).toBeTruthy();
  });

  it('muestra correctamente el estado visual de una tarea pendiente', async () => {
    const pendingTask = { id: '2', title: 'Comprar pan', status: 'pending' as const };

    await render(<TaskList tasks={[pendingTask]} />);

    expect(screen.getByText('Comprar pan')).toBeTruthy();
    // Verifica el texto exacto de estado, incluyendo el símbolo de círculo vacío.
    expect(screen.getByText('○ Pendiente')).toBeTruthy();
  });

});
