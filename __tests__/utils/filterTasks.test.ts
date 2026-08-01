import { filterTasksByStatus } from '../../src/utils/filterTasks';
import { Task } from '../../src/types';

const mockTasks: Task[] = [
  { id: '1', title: 'Comprar leche', status: 'pending' },
  { id: '2', title: 'Estudiar React Native', status: 'completed' },
  { id: '3', title: 'Hacer ejercicio', status: 'pending' },
  { id: '4', title: 'Leer documentación de Jest', status: 'completed' },
];

describe('filterTasksByStatus', () => {
  it('devuelve solo las tareas con el estado indicado', () => {
    const result = filterTasksByStatus(mockTasks, 'completed');
    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('Estudiar React Native');
  });

  it('devuelve un arreglo vacío cuando no hay coincidencias', () => {
    const result = filterTasksByStatus(mockTasks, 'archived');
    expect(result).toEqual([]);
  });

  it('devuelve todas las tareas cuando el estado es "all"', () => {
    const result = filterTasksByStatus(mockTasks, 'all');
    expect(result).toHaveLength(4);
  });

  it('lanza un error cuando el estado es inválido', () => {
    // @ts-expect-error probando entrada inválida en runtime
    expect(() => filterTasksByStatus(mockTasks, 'invalido')).toThrow();
  });

  it('incluye las tareas correctas al filtrar por "pending"', () => {
    const result = filterTasksByStatus(mockTasks, 'pending');
    const titulos = result.map((t) => t.title);
    // Verifica que los títulos esperados están presentes en el resultado.
    expect(titulos).toContain('Comprar leche');
    expect(titulos).toContain('Hacer ejercicio');
    // Verifica que las tareas completadas NO aparezcan en el resultado.
    expect(titulos).not.toContain('Estudiar React Native');
    expect(titulos).not.toContain('Leer documentación de Jest');
    // Verifica que la cantidad de resultados sea exactamente la esperada.
    expect(result).toHaveLength(2);
  });

  it('lanza un error cuando el estado es null o undefined', () => {
    // @ts-expect-error probando null en runtime
    expect(() => filterTasksByStatus(mockTasks, null)).toThrow();
    // @ts-expect-error probando undefined en runtime
    expect(() => filterTasksByStatus(mockTasks, undefined)).toThrow();
  });

  it('devuelve un arreglo vacío cuando no hay tareas', () => {
    const result = filterTasksByStatus([], 'completed');
    expect(result).toEqual([]);
  });

  it('el mensaje de error contiene el estado inválido recibido', () => {
    // @ts-expect-error probando entrada inválida en runtime
    expect(() => filterTasksByStatus(mockTasks, 'zzz')).toThrow('Estado inválido: zzz');
  });
});
