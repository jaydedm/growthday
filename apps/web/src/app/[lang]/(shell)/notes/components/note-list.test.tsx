import { render, screen, act, fireEvent } from '@/jest/test-utils';
import NoteList from './note-list';
import { RudderAnalytics } from '@rudderstack/analytics-js';

describe('Note List', () => {
  
  beforeEach(async () => {
    // IntersectionObserver isn't available in test environment
    const mockIntersectionObserver = jest.fn();
    mockIntersectionObserver.mockReturnValue({
      observe: () => null,
      unobserve: () => null,
      disconnect: () => null
    });
    window.IntersectionObserver = mockIntersectionObserver;

    analytics = window.analytics = new RudderAnalytics();
    
    jest.mock('next/navigation', () => ({
      usePathname() {
        return jest.fn().mockReturnValue('/notes');
      },
    }));
    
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

  afterEach(() => jest.clearAllMocks());

  it('renders page title', async () => {
    const title = await screen.findByTestId('notes-title');
    expect(title).toBeVisible();
  });

  it('renders filter all notes button', async () => {
    const filterAllNotesButton = await screen.findByTestId('notes-filter-by-all-button');
    expect(filterAllNotesButton).toBeVisible();
    fireEvent.click(filterAllNotesButton);
  });

  it('renders filter daily fire notes button', async () => {  
    const filterDailyFireNotesButton = await screen.findByTestId('notes-filter-by-daily-fire-button');
    expect(filterDailyFireNotesButton).toBeVisible();
    fireEvent.click(filterDailyFireNotesButton);
  });

  it('renders filter course notes button', async () => { 
    const filterCourseNotesButton = await screen.findByTestId('notes-filter-by-courses-button');
    expect(filterCourseNotesButton).toBeVisible();
    fireEvent.click(filterCourseNotesButton);
  });

  it('renders filter events notes button', async () => { 
    const filterEventNotesButton = await screen.findByTestId('notes-filter-by-event-button');
    expect(filterEventNotesButton).toBeVisible();
    fireEvent.click(filterEventNotesButton);
  });

  it('renders filter pinned notes button', async () => { 
    const filterPinnedNotesButton = await screen.findByTestId('notes-filter-by-pinned-button');
    expect(filterPinnedNotesButton).toBeVisible();
    fireEvent.click(filterPinnedNotesButton);
  });
});