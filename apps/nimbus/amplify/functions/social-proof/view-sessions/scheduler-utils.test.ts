import {
  EventBridgeClient,
  DescribeRuleCommand,
  PutRuleCommand
} from '@aws-sdk/client-eventbridge';
import { Logger } from '@aws-lambda-powertools/logger';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import {
  getSchedulerNameFromParamStore,
  ensureSchedulerIsEnabled,
  disableScheduler
} from './scheduler-utils';

jest.mock('@aws-sdk/client-eventbridge');
jest.mock('@aws-lambda-powertools/parameters/ssm');
jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn()
    }))
  };
});

describe('SchedulerUtils', () => {
  const mockLogger = new Logger();
  const mockEventBridgeClient = new EventBridgeClient();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getSchedulerNameFromParamStore', () => {
    it('should fetch the scheduler name from SSM Parameter Store', async () => {
      const mockSchedulerName = 'testScheduler';
      (getParameter as jest.Mock).mockResolvedValue(mockSchedulerName);

      const result = await getSchedulerNameFromParamStore(
        'testParam',
        mockLogger
      );

      expect(getParameter).toHaveBeenCalledWith('testParam');
      expect(result).toBe(mockSchedulerName);
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Fetching scheduler name from SSM parameter: testParam'
      );
    });

    it('should throw an error if the parameter name is not defined', async () => {
      await expect(
        getSchedulerNameFromParamStore('', mockLogger)
      ).rejects.toThrow('Parameter name is not defined');
    });

    it('should throw an error if the scheduler name is not found', async () => {
      (getParameter as jest.Mock).mockResolvedValue(null);

      await expect(
        getSchedulerNameFromParamStore('testParam', mockLogger)
      ).rejects.toThrow(
        'Failed to load scheduler name from SSM parameter: testParam'
      );
    });
  });

  describe('ensureSchedulerIsEnabled', () => {
    it('should enable the scheduler if it is disabled', async () => {
      (mockEventBridgeClient.send as jest.Mock).mockResolvedValueOnce({
        State: 'DISABLED'
      });

      await ensureSchedulerIsEnabled('testScheduler', mockLogger);

      expect(DescribeRuleCommand).toHaveBeenCalledWith({
        Name: 'testScheduler'
      });
      expect(PutRuleCommand).toHaveBeenCalledWith({
        Name: 'testScheduler',
        State: 'ENABLED',
        ScheduleExpression: 'rate(1 minute)'
      });
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Ensuring scheduler testScheduler is enabled.'
      );
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Scheduler testScheduler is disabled. Enabling it now...'
      );
    });

    it('should not enable the scheduler if it is already enabled', async () => {
      (mockEventBridgeClient.send as jest.Mock).mockResolvedValueOnce({
        State: 'ENABLED'
      });

      await ensureSchedulerIsEnabled('testScheduler', mockLogger);

      expect(DescribeRuleCommand).toHaveBeenCalledWith({
        Name: 'testScheduler'
      });
      expect(PutRuleCommand).not.toHaveBeenCalled();
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Scheduler testScheduler is already enabled.'
      );
    });

    it('should handle unexpected states', async () => {
      (mockEventBridgeClient.send as jest.Mock).mockResolvedValueOnce({
        State: 'UNKNOWN'
      });

      await ensureSchedulerIsEnabled('testScheduler', mockLogger);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Scheduler testScheduler is in an unexpected state: UNKNOWN'
      );
    });

    it('should handle errors and log them', async () => {
      const mockError = new Error('Test error');
      (mockEventBridgeClient.send as jest.Mock).mockRejectedValueOnce(
        mockError
      );

      await expect(
        ensureSchedulerIsEnabled('testScheduler', mockLogger)
      ).rejects.toThrow('Test error');

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Failed to enable scheduler: Test error'
      );
    });
  });

  describe('disableScheduler', () => {
    it('should disable the scheduler if it is enabled', async () => {
      (mockEventBridgeClient.send as jest.Mock).mockResolvedValueOnce({
        State: 'ENABLED'
      });

      await disableScheduler('testScheduler', mockLogger);

      expect(DescribeRuleCommand).toHaveBeenCalledWith({
        Name: 'testScheduler'
      });
      expect(PutRuleCommand).toHaveBeenCalledWith({
        Name: 'testScheduler',
        State: 'DISABLED',
        ScheduleExpression: 'rate(1 minute)'
      });
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Disabling scheduler testScheduler'
      );
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Scheduler testScheduler is enabled. Disabling it now...'
      );
    });

    it('should not disable the scheduler if it is already disabled', async () => {
      (mockEventBridgeClient.send as jest.Mock).mockResolvedValueOnce({
        State: 'DISABLED'
      });

      await disableScheduler('testScheduler', mockLogger);

      expect(DescribeRuleCommand).toHaveBeenCalledWith({
        Name: 'testScheduler'
      });
      expect(PutRuleCommand).not.toHaveBeenCalled();
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Scheduler testScheduler is already disabled.'
      );
    });

    it('should handle unexpected states', async () => {
      (mockEventBridgeClient.send as jest.Mock).mockResolvedValueOnce({
        State: 'UNKNOWN'
      });

      await disableScheduler('testScheduler', mockLogger);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Scheduler testScheduler is in an unexpected state: UNKNOWN'
      );
    });

    it('should handle errors and log them', async () => {
      const mockError = new Error('Test error');
      (mockEventBridgeClient.send as jest.Mock).mockRejectedValueOnce(
        mockError
      );

      await expect(
        disableScheduler('testScheduler', mockLogger)
      ).rejects.toThrow('Test error');

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Failed to disable scheduler: Error: Test error'
      );
    });
  });
});
