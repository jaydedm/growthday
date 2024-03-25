import { render, screen, act } from '@/jest/test-utils';
import HomePage from './home-page';

describe('Home Page', () => {
  beforeEach(async () => {
    await act(async () => {
      render(<HomePage />, {
        catalog: { home: { title: 'Home as per i18n' } },
      });
    });
  });

  it('renders a heading', async () => {
    const heading = await screen.findByTestId('home-title');
    expect(heading).toHaveTextContent('Home as per i18n');
  });
});
