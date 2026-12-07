import { render, screen } from '@testing-library/react-native';
import { resources } from '../src/assets/catalog';
import Credits from '../src/features/credits/Credits';

describe('pantalla de Créditos (4.1)', () => {
  test('muestra localmente autor, origen y condiciones de cada recurso', async () => {
    await render(<Credits />);
    expect(screen.getByRole('header', { name: 'Créditos' })).toBeOnTheScreen();
    for (const r of resources) {
      expect(screen.getByRole('header', { name: r.title })).toBeOnTheScreen();
      expect(screen.getByText(r.author)).toBeOnTheScreen();
      expect(screen.getByText(r.origin)).toBeOnTheScreen();
      expect(screen.getByText(r.terms)).toBeOnTheScreen();
    }
  });
});