import { render, screen, act } from '@/jest/test-utils';
import { NoteListItem } from './note-list-item';
import { RudderAnalytics } from '@rudderstack/analytics-js';
import { EntityType, Note } from '@/API';
import { QueryKey } from '@tanstack/react-query';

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
    
    const note: Note = {
      id: '1',
      _version: 1,
      content: '<p>Foo Bar Baz</p>',
      _lastChangedAt: '',
      createdAt: '',
      updatedAt: '',
      entityType: EntityType.CourseLesson
    };

    const queryKey: QueryKey = ['notes', {}];

    await act(async () => {
      render(<NoteListItem note={note} queryKey={queryKey}/>, {
        catalog: {
          'notes': {
            'course': 'Course',
            'course-chapter': 'Course Chapter',
            'course-lesson': 'Course Lesson',
            'daily-fire': 'Daily Fire',
            'featured-video': 'Featured Video',
            'replay': 'Replay'
          }
        },
      });
    });
  });

  afterEach(() => jest.clearAllMocks());

  it('renders pinned icon', async () => {
    const outlinedPinnedIcon = await screen.findByTestId('PushPinOutlinedIcon');
    expect(outlinedPinnedIcon).toBeVisible();
  });

  it('renders menu icon', async () => {
    const menuIcon = await screen.findByTestId('MoreVertIcon');
    expect(menuIcon).toBeVisible();
  });

  it('renders note entity type', async () => {
    const entityType = await screen.findByText('COURSE LESSON');
    expect(entityType).toBeVisible();
  });

  it('renders note content', async () => {
    const noteContent = await screen.findByText('Foo Bar Baz');
    expect(noteContent).toBeVisible();
  });

});