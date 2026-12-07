import { fireEvent, render, screen } from '@testing-library/react-native';
import { resourceById, resources, textureByBodyId } from '../src/assets/catalog';
import { clearResourceDiagnostics, getResourceDiagnostics } from '../src/assets/diagnostics';
import { Portrait } from '../src/features/expedition/Center';

beforeEach(() => {
  clearResourceDiagnostics();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('inventario de recursos (4.1)', () => {
  test('cada recurso tiene ID único, referencia y datos de procedencia completos', () => {
    const ids = resources.map(r => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of resources) {
      expect(r.source).toBeDefined();
      for (const campo of [r.title, r.author, r.origin, r.terms]) {
        expect(campo.trim().length).toBeGreaterThan(0);
      }
    }
  });

  test('los textos no contienen caracteres corruptos de codificación', () => {
    for (const r of resources) {
      for (const campo of [r.title, r.author, r.origin, r.terms]) {
        expect(campo).not.toMatch(/[ÃÂ]/);
      }
    }
  });

  test('resourceById resuelve «earth» y devuelve undefined para un ID inexistente', () => {
    expect(resourceById('earth')?.title).toBe('Retrato de la Tierra');
    expect(resourceById('no-existe')).toBeUndefined();
  });

  test('las texturas empaquetadas se asocian a cuerpos y conservan atribución', () => {
    for (const id of ['sol', 'tierra', 'luna', 'jupiter', 'pluton']) {
      const texture = textureByBodyId(id);
      expect(texture).toBeDefined();
      expect(texture?.source).toBeDefined();
      expect(texture?.terms.trim().length).toBeGreaterThan(0);
    }
    expect(textureByBodyId('cinturon-kuiper')).toBeUndefined();
  });
});

describe('recuperación de un fallo de recurso (4.2)', () => {
  test('un ID desconocido muestra la alternativa textual y registra el diagnóstico', async () => {
    await render(<Portrait id="no-existe" />);
    expect(screen.getByText('Retrato de la Tierra no disponible.')).toBeOnTheScreen();
    expect(getResourceDiagnostics()).toEqual([{ id: 'no-existe', cause: 'unknown-id' }]);
  });

  test('un fallo de decodificación muestra la alternativa textual y registra el diagnóstico', async () => {
    await render(<Portrait id="earth" />);
    await fireEvent(screen.getByLabelText('Retrato de la Tierra'), 'error');
    expect(screen.getByText('Retrato de la Tierra no disponible.')).toBeOnTheScreen();
    expect(getResourceDiagnostics()).toEqual([{ id: 'earth', cause: 'decode' }]);
  });

  test('el diagnóstico no expone rutas del sistema', async () => {
    await render(<Portrait id="earth" />);
    await fireEvent(screen.getByLabelText('Retrato de la Tierra'), 'error');
    expect(JSON.stringify(getResourceDiagnostics())).not.toMatch(/[A-Za-z]:\\|\/Users\/|\/home\//);
  });
});
