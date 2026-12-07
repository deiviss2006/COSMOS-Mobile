import { render, screen } from '@testing-library/react-native';
import { resources } from '../src/assets/catalog';
import Credits from '../src/features/credits/Credits';

describe('pantalla de Créditos (4.1)', () => {
  test('muestra localmente autor, origen y condiciones de cada recurso', async () => {
    await render(<Credits />);
    expect(screen.getByRole('header', { name: 'Créditos' })).toBeOnTheScreen();
    for (const r of resources) {
      expect(screen.getByRole('header', { name: r.title })).toBeOnTheScreen();
      expect(screen.getAllByText(r.author).length).toBeGreaterThan(0);
      expect(screen.getAllByText(r.origin).length).toBeGreaterThan(0);
      expect(screen.getAllByText(r.terms).length).toBeGreaterThan(0);
    }
  });
});