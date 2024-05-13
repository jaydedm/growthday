import { render, screen, act, fireEvent } from '@/jest/test-utils';
import NoteList from './note-list';
import { RudderAnalytics } from '@rudderstack/analytics-js';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn().mockReturnValue('/notes'),
}));

describe('Note List', () => {
  let trackMock: jest.Mock;

  beforeEach(async () => {
    // IntersectionObserver isn't available in test environment
    const mockIntersectionObserver = jest.fn();
    mockIntersectionObserver.mockReturnValue({
      observe: () => null,
      unobserve: () => null,
      disconnect: () => null
    });
    window.IntersectionObserver = mockIntersectionObserver;

    trackMock = jest.fn();
    window.analytics = new RudderAnalytics();
    window.analytics.track = trackMock;
    
    await act(async () => {
      render(<NoteList />, {
        catalog: {
          'notes': {
            'title': 'Notes',
            'search-label': 'Search Notes',
            'all': 'All',
            'daily-fire': 'Daily Fire',
            'courses': 'Courses',
            'events': 'Events',
            'pinned': 'Pinned'
          }
        },
      });
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders page title', async () => {
    const title = await screen.findByTestId('notes-title');
    expect(title).toBeVisible();
  });

  it.each([
    ['all', 'notes-filter-by-all-button'],
    ['daily-fire', 'notes-filter-by-daily-fire-button'],
    ['courses', 'notes-filter-by-courses-button'],
    ['event', 'notes-filter-by-event-button'],
    ['pinned', 'notes-filter-by-pinned-button'],
  ])('renders filter %s notes button', async (_, buttonTestId) => {
    const filterButton = await screen.findByTestId(buttonTestId);
    expect(filterButton).toBeVisible();
    fireEvent.click(filterButton);
    expect(trackMock).toHaveBeenCalledWith('Click', {
      element_id: buttonTestId,
      type: 'BUTTON',
    });
  });
});
