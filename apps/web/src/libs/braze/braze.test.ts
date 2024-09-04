import { changeBrazeUser, initializeBraze } from './index';
import { Session } from 'next-auth';
import type BrazeType from '@braze/web-sdk';

describe('Braze Integration', () => {
  beforeEach(() => {
    // Clear mocks and reset window.braze before each test
    jest.clearAllMocks();
    window.braze = undefined;
  });

  describe('changeBrazeUser', () => {
    it('should call changeUser with correct UUID when session has custom UUID', () => {
      // Mock Braze SDK's changeUser function
      window.braze = {
        changeUser: jest.fn()
      } as unknown as typeof BrazeType;

      const session: Session = {
        user: { 'custom:uuid': 'test-uuid' }
      } as any;

      changeBrazeUser(session);

      // Check if changeUser is called with the correct UUID
      expect(window.braze.changeUser).toHaveBeenCalledWith('test-uuid');
    });

    it('should not call changeUser when braze is not initialized', () => {
      const session: Session = {
        user: { 'custom:uuid': 'test-uuid' }
      } as any;

      changeBrazeUser(session);

      // Check if changeUser is not called
      expect(window.braze).toBeUndefined();
    });

    it('should not call changeUser when session does not have custom UUID', () => {
      window.braze = {
        changeUser: jest.fn()
      } as unknown as typeof BrazeType;

      const session: Session = {
        user: {}
      } as any;

      changeBrazeUser(session);

      // Check if changeUser is not called
      expect(window.braze.changeUser).not.toHaveBeenCalled();
    });
  });

  describe('initializeBraze', () => {
    it('should change user if Braze SDK is already initialized', async () => {
      const mockBraze = {
        isInitialized: jest.fn().mockReturnValue(true),
        changeUser: jest.fn()
      } as unknown as typeof BrazeType;

      window.braze = mockBraze;

      const session: Session = {
        user: { 'custom:uuid': 'test-uuid' }
      } as any;

      await initializeBraze(session);

      expect(window.braze.changeUser).toHaveBeenCalledWith('test-uuid');
    });

    it('should not initialize Braze if already initialized', async () => {
      const mockBraze = {
        isInitialized: jest.fn().mockReturnValue(true),
        initialize: jest.fn(),
        changeUser: jest.fn(),
        openSession: jest.fn()
      } as unknown as typeof BrazeType;

      window.braze = mockBraze;

      const session: Session = {
        user: { 'custom:uuid': 'test-uuid' }
      } as any;

      await initializeBraze(session);

      // Check that initialize is not called since it's already initialized
      expect(window.braze.initialize).not.toHaveBeenCalled();
    });
  });
});
