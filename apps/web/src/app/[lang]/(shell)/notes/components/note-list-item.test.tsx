import { render, screen, act, fireEvent } from '@/jest/test-utils';
import { NoteListItem } from './note-list-item';
import { RudderAnalytics } from '@rudderstack/analytics-js';
import { EntityType, Note } from '@/__generated__/API';
import { QueryKey } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import userEvent from '@testing-library/user-event';
import { useDebounceCallback } from 'usehooks-ts';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn().mockReturnValue('/notes'),
}));

jest.mock('@/utils/amplify-utils-client', () => {
  const graphql = jest.fn().mockReturnValue({ errors: [] });
  const useGraphqlClient = jest.fn().mockReturnValue({ graphql });
  return { useGraphqlClient };
});

jest.mock('usehooks-ts', () => ({
  useDebounceCallback: jest
    .fn()
    .mockReturnValue({ flush: jest.fn().mockReturnValue(null) }),
}));

describe('Note List', () => {
  let trackMock: jest.Mock;

  beforeEach(async () => {
    jest.clearAllMocks();
    // IntersectionObserver isn't available in test environment
    const mockIntersectionObserver = jest.fn();
    mockIntersectionObserver.mockReturnValue({
      observe: () => null,
      unobserve: () => null,
      disconnect: () => null,
    });
    window.IntersectionObserver = mockIntersectionObserver;

    trackMock = jest.fn();
    window.analytics = new RudderAnalytics();
    window.analytics.track = trackMock;

    const note: Note = {
      id: '1',
      _version: 1,
      content: '<p>Foo Bar Baz</p>',
      _lastChangedAt: '',
      createdAt: '',
      updatedAt: '',
      entityType: EntityType.COURSE_LESSON,
    };

    const queryKey: QueryKey = ['notes', {}];

    await act(async () => {
      render(<NoteListItem note={note} queryKey={queryKey} />, {
        catalog: {
          notes: {
            course: 'Course',
            'course-chapter': 'Course Chapter',
            'course-lesson': 'Course Lesson',
            'daily-fire': 'Daily Fire',
            'featured-video': 'Featured Video',
            replay: 'Replay',
          },
        },
      });
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // it('calls graphql client and analytics track when pinned is clicked', async () => {
  //   const outlinedPinnedIcon = await screen.findByTestId('PushPinOutlinedIcon');
  //   expect(outlinedPinnedIcon).toBeVisible();
  //   fireEvent.click(screen.getByTestId('notes-pin-note-button'));
  //   expect(useGraphqlClient).toHaveBeenCalledTimes(1);
  //   expect(trackMock).toHaveBeenCalledTimes(1);
  // });

  // it('calls graphql client and analytics track when delete is clicked', async () => {
  //   fireEvent.click(screen.getByTestId('notes-note-menu-button'));
  //   await act(async () => {
  //     fireEvent.click(screen.getByTestId('notes-note-menu-button'));
  //     fireEvent.click(screen.getByTestId('notes-delete-note-button'));
  //   });
  //   expect(useGraphqlClient).toHaveBeenCalledTimes(4);
  //   expect(trackMock).toHaveBeenCalledTimes(3);
  // });

  it('renders note entity type', async () => {
    const entityType = await screen.findByText('COURSE LESSON');
    expect(entityType).toBeVisible();
  });

  it('renders, edits and saves note content', async () => {
    const noteContent = await screen.findByText('Foo Bar Baz');
    expect(noteContent).toBeVisible();
    const quillContainer = await screen.findByTestId('react-quill-container');
    userEvent.type(
      quillContainer.querySelector('.ql-editor')!,
      'Hello, World!'
    );
    expect(useDebounceCallback).toHaveBeenCalledTimes(1);
  });
});
