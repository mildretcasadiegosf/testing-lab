import { renderHook, act } from '@testing-library/react-native';
import { useCreateTask } from '../../src/hooks/useCreateTask';
import * as taskService from '../../src/services/taskService';

// Se aísla el servicio de tareas para simular el comportamiento de la red y evitar efectos secundarios en el backend real durante las pruebas unitarias.
jest.mock('../../src/services/taskService');

const mockedCreateTask = taskService.createTask as jest.MockedFunction<typeof taskService.createTask>;

describe('useCreateTask', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('1. debe inicializarse con estado "idle" y lista de tareas vacía', async () => {
        const { result } = await renderHook(() => useCreateTask());

        expect(result.current.status).toBe('idle');
        expect(result.current.tasks).toEqual([]);
    });

    it('2. debe cambiar a "loading" y luego a "success" al crear una tarea exitosamente', async () => {
        const mockTask = { id: '123', title: 'Test Task', status: 'pending' as const };

        // Creamos una promesa controlada para verificar el estado loading
        let resolveTask: (value: any) => void;
        const promise = new Promise((resolve) => {
            resolveTask = resolve;
        });
        mockedCreateTask.mockReturnValueOnce(promise as any);

        const { result } = await renderHook(() => useCreateTask());

        // Iniciamos el submit
        let submitAction: Promise<void>;
        await act(async () => {
            submitAction = result.current.submit('Test Task');
        });

        // Verificamos estado loading antes de resolver la promesa
        expect(result.current.status).toBe('loading');

        // Resolvemos la promesa
        await act(async () => {
            resolveTask!(mockTask);
        });

        await act(async () => {
            await submitAction!;
        });

        // Verificamos estado final
        expect(result.current.status).toBe('success');
        expect(result.current.tasks).toContainEqual(mockTask);
        expect(result.current.tasks[0]).toEqual(mockTask);
    });

    it('3. debe cambiar a estado "error" si la creación de la tarea falla', async () => {
        mockedCreateTask.mockRejectedValueOnce(new Error('API Error'));

        const { result } = await renderHook(() => useCreateTask());

        await act(async () => {
            await result.current.submit('Failed Task');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.tasks).toEqual([]);
    });

    it('4. debe eliminar una tarea de la lista local correctamente', async () => {
        const mockTask = { id: '1', title: 'Task to remove', status: 'pending' as const };
        mockedCreateTask.mockResolvedValueOnce(mockTask);

        const { result } = await renderHook(() => useCreateTask());

        // Primero agregamos una tarea
        await act(async () => {
            await result.current.submit('Task to remove');
        });
        expect(result.current.tasks).toHaveLength(1);

        // Luego la eliminamos
        await act(async () => {
            result.current.removeTask('1');
        });

        expect(result.current.tasks).toHaveLength(0);
    });
});
