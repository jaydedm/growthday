import { ScheduledEvent, Context } from 'aws-lambda';
import { handler } from './view-session-watchdog-handler';
import {
  fetchActiveViewSessions,
  deleteSessionById,
  fetchNextActiveSession
} from './view-session-graphql-utils';
import {
  getSchedulerNameFromParamStore,
  disableScheduler
} from './scheduler-utils';
import { Logger } from '@aws-lambda-powertools/logger';

jest.mock('./view-session-graphql-utils');
jest.mock('./scheduler-utils');

// Mock the Logger
jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      debug: jest.fn(),
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn()
    }))
  };
});

describe('ViewSessionWatchdogHandler', () => {
  const mockLogger = new Logger();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.SCHEDULER_PARAM_NAME = 'testSchedulerParam';
  });

  const mockEvent: ScheduledEvent = {} as ScheduledEvent;
  const mockContext: Context = {} as Context;

  it('should fetch active view sessions, delete expired sessions, and disable the scheduler if no sessions remain', async () => {
    const mockSessions = [
      {
        id: '1',
        updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString()
      },
      { id: '2', updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString() }
    ];

    (fetchActiveViewSessions as jest.Mock).mockResolvedValue({
      data: {
        listActiveViewSessions: {
          items: mockSessions,
          nextToken: null
        }
      },
      errors: []
    });

    (fetchNextActiveSession as jest.Mock).mockResolvedValue({
      data: {
        listActiveViewSessions: {
          items: [],
          nextToken: null
        }
      },
      errors: []
    });

    const mockSchedulerName = 'testScheduler';
    (getSchedulerNameFromParamStore as jest.Mock).mockResolvedValue(
      mockSchedulerName
    );
    (deleteSessionById as jest.Mock).mockResolvedValue({
      data: { deleteActiveViewSession: { id: '1' } },
      errors: []
    });
    (disableScheduler as jest.Mock).mockResolvedValue(undefined);

    await handler(mockEvent, mockContext);

    expect(fetchActiveViewSessions).toHaveBeenCalledTimes(1);
    expect(deleteSessionById).toHaveBeenCalledTimes(mockSessions.length);
    expect(disableScheduler).toHaveBeenCalledWith(
      mockSchedulerName,
      expect.any(Object)
    );
  });

  it('should not disable the scheduler if active sessions remain', async () => {
    const mockSessions = [
      { id: '1', updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString() }
    ];

    (fetchActiveViewSessions as jest.Mock).mockResolvedValue({
      data: {
        listActiveViewSessions: {
          items: mockSessions,
          nextToken: null
        }
      },
      errors: []
    });

    (fetchNextActiveSession as jest.Mock).mockResolvedValue({
      data: {
        listActiveViewSessions: {
          items: [mockSessions[0]]
        }
      },
      errors: []
    });

    await handler(mockEvent, mockContext);

    expect(fetchActiveViewSessions).toHaveBeenCalledTimes(1);
    expect(deleteSessionById).toHaveBeenCalledTimes(mockSessions.length);
    expect(disableScheduler).not.toHaveBeenCalled();
  });

  it('should handle multiple pages of active sessions and use nextToken in subsequent fetches', async () => {
    const mockSessionsPage1 = [
      { id: '1', updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString() }
    ];
    const mockSessionsPage2 = [
      { id: '2', updatedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString() }
    ];
    const nextTokenPage2 = 'nextTokenPage2';

    (fetchActiveViewSessions as jest.Mock)
      .mockResolvedValueOnce({
        data: {
          listActiveViewSessions: {
            items: mockSessionsPage1,
            nextToken: nextTokenPage2
          }
        },
        errors: []
      })
      .mockResolvedValueOnce({
        data: {
          listActiveViewSessions: {
            items: mockSessionsPage2,
            nextToken: null
          }
        },
        errors: []
      });

    (fetchNextActiveSession as jest.Mock).mockResolvedValue({
      data: {
        listActiveViewSessions: {
          items: [],
          nextToken: null
        }
      },
      errors: []
    });

    const mockSchedulerName = 'testScheduler';
    (getSchedulerNameFromParamStore as jest.Mock).mockResolvedValue(
      mockSchedulerName
    );
    (deleteSessionById as jest.Mock).mockResolvedValue({
      data: { deleteActiveViewSession: { id: '1' } },
      errors: []
    });
    (disableScheduler as jest.Mock).mockResolvedValue(undefined);

    await handler(mockEvent, mockContext);

    expect(fetchActiveViewSessions).toHaveBeenCalledTimes(2); // Two pages of results
    expect(fetchActiveViewSessions).toHaveBeenNthCalledWith(
      2,
      expect.any(String),
      nextTokenPage2
    ); // Ensure second call uses the nextToken
    expect(deleteSessionById).toHaveBeenCalledTimes(
      mockSessionsPage1.length + mockSessionsPage2.length
    );
    expect(disableScheduler).toHaveBeenCalledWith(
      mockSchedulerName,
      expect.any(Object)
    );
  });
});
