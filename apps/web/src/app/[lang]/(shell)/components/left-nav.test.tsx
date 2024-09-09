import { render, screen, act } from '@/jest/test-utils';
import { LeftNav } from './left-nav';

jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: () => null
    };
  },
  usePathname() {
    return '/';
  },
  useServerInsertedHTML() {}
}));

describe('Left Navigation', () => {
  afterEach(() => jest.clearAllMocks());

  it('renders', async () => {
    await act(async () => {
      render(<LeftNav />, {
        catalog: {
          'left-nav': {
            home: 'Home'
          }
        }
      });
    });
    const leftNav = await screen.findByTestId('left-nav');
    expect(leftNav).toBeVisible();
  });
});
