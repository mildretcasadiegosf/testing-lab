import { validateTaskTitle } from '../../src/utils/validateTask';

describe('validateTaskTitle', () => {
  describe('cuando el título es válido', () => {
    it('retorna null para un título con longitud válida', () => {
      expect(validateTaskTitle('Comprar leche')).toBeNull();
    });

    it('retorna null para un título con exactamente 3 caracteres', () => {
      expect(validateTaskTitle('Abc')).toBeNull();
    });

    it('retorna null para un título con exactamente 100 caracteres', () => {
      const titulo100 = 'A'.repeat(100);
      expect(validateTaskTitle(titulo100)).toBeNull();
    });
  });

  describe('cuando el título es inválido', () => {
    it('retorna mensaje de error para un string vacío', () => {
      expect(validateTaskTitle('')).toBe('El título es obligatorio');
    });

    it('retorna mensaje de error para un string con solo espacios', () => {
      expect(validateTaskTitle('   ')).toBe('El título es obligatorio');
    });

    it('retorna mensaje de error para un título con menos de 3 caracteres', () => {
      expect(validateTaskTitle('Ab')).toBe('El título debe tener al menos 3 caracteres');
    });

    it('retorna mensaje de error para un título con más de 100 caracteres', () => {
      const titulo101 = 'A'.repeat(101);
      expect(validateTaskTitle(titulo101)).toBe('El título no puede exceder los 100 caracteres');
    });

    it('ignora los espacios que rodean un título válido (trim)', () => {
      // El título es válido una vez recortados los espacios laterales.
      expect(validateTaskTitle('   Comprar pan   ')).toBe(null);
    });

    it('cuenta la longitud sin los espacios laterales', () => {
      // "  xy  " tiene 2 caracteres reales -> mensaje de longitud mínima.
      expect(validateTaskTitle('  xy  ')).toBe('El título debe tener al menos 3 caracteres');
    });

    // Caso límite 1: entradas nulas/indefinidas.
    it('trata null y undefined como título obligatorio', () => {
      // @ts-expect-error probando null en runtime
      expect(validateTaskTitle(null)).toBe('El título es obligatorio');
      // @ts-expect-error probando undefined en runtime
      expect(validateTaskTitle(undefined)).toBe('El título es obligatorio');
    });

    // Caso límite 2: entradas de tipo inesperado en runtime.
    it('lanza un error cuando recibe un número (entrada inesperada)', () => {
      // Un número truthy no tiene .trim(), por lo que se lanza una excepción.
      // @ts-expect-error probando número en runtime
      expect(() => validateTaskTitle(12345)).toThrow();
    });
  });
});
