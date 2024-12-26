import { SQSEvent } from 'aws-lambda';
import { mockClient } from 'aws-sdk-client-mock';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { migrationHandler, MigrationConfig } from './common-handler'; // Update this import to match your actual file name
import { findUserByEmail } from '../../functions/utils/cognito';
import { getDocuments } from '../utils/mongo-util';
import { runGraphqlQuery } from '../../strapi-data-sync/functions/sqs/utils/run-graphql-query';

// Mock the external dependencies
jest.mock('../../functions/utils/cognito');
jest.mock('../utils/mongo-util');
jest.mock('../../strapi-data-sync/functions/sqs/utils/run-graphql-query');
const sqsMock = mockClient(SQSClient);

describe('migrationHandler', () => {
  const mockLogger = {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  };

  const mockConfig: MigrationConfig = {
    logger: mockLogger as any,
    userPoolId: 'test-user-pool',
    databaseName: 'mongodb',
    collectionName: 'Journals',
    appsyncModel: 'Journal',
    deadLetterQueueUrl: 'https://sqs.test-region.amazonaws.com/test-dlq',
    batchSize: 100,
    transformFunction: jest.fn((doc, userId) => ({ ...doc, owner: userId }))
  };

  // Setup mock SQS event
  const mockSQSEvent: SQSEvent = {
    Records: [
      {
        body: JSON.stringify({
          Type: 'Notification',
          MessageId: 'b8306442-3f11-5627-b773-3b2e56a999e1',
          TopicArn:
            'arn:aws:sns:us-east-1:851725370094:lavkMongoDataSyncTopicMongoSync',
          Message: JSON.stringify({
            uuid: '6c34adcd-21e0-4500-8d9e-a17ffdb61502',
            email: 'test@example.com'
          }),
          Timestamp: '2024-09-24T07:17:12.530Z'
        }),
        messageId: '1',
        receiptHandle: '',
        attributes: {
          ApproximateReceiveCount: '',
          SentTimestamp: '',
          SenderId: '',
          ApproximateFirstReceiveTimestamp: ''
        },
        messageAttributes: {},
        md5OfBody: '',
        eventSource: '',
        eventSourceARN: '',
        awsRegion: ''
      }
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
    sqsMock.reset();
  });

  it('should successfully process migration when user is found and documents exist', async () => {
    // Mock findUserByEmail to return a user
    (findUserByEmail as jest.Mock).mockResolvedValue({
      Username: '4a9046ba-047f-4959-b402-9e44e579ef7f'
    });

    // Mock getDocuments to return some documents and then an empty array
    (getDocuments as jest.Mock)
      .mockResolvedValueOnce([{ _id: '1' }, { _id: '2' }])
      .mockResolvedValueOnce([]);

    // Mock runGraphqlQuery to resolve successfully
    (runGraphqlQuery as jest.Mock).mockResolvedValue({ data: {} });

    const result = await migrationHandler(mockSQSEvent, mockConfig);

    expect(result.statusCode).toBe(200);
    expect(result.body).toBe('Migration completed successfully');
    expect(findUserByEmail).toHaveBeenCalledWith({
      email: 'test@example.com',
      userPoolId: 'test-user-pool'
    });
    expect(getDocuments).toHaveBeenCalledTimes(2);
    expect(runGraphqlQuery).toHaveBeenCalledTimes(2);
    expect(mockConfig.transformFunction).toHaveBeenCalledTimes(2);
    expect(mockLogger.info).toHaveBeenCalledWith(
      'Migration completed for UUID: 6c34adcd-21e0-4500-8d9e-a17ffdb61502'
    );
  });

  it('should return 400 when user is not found', async () => {
    // Mock findUserByEmail to return null (user not found)
    (findUserByEmail as jest.Mock).mockResolvedValue(null);

    const result = await migrationHandler(mockSQSEvent, mockConfig);

    expect(result.statusCode).toBe(400);
    expect(result.body).toBe('User not found');
    expect(findUserByEmail).toHaveBeenCalledWith({
      email: 'test@example.com',
      userPoolId: 'test-user-pool'
    });
    expect(getDocuments).not.toHaveBeenCalled();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'User not found for email: test@example.com'
    );
  });

  it('should send failed documents to DLQ', async () => {
    // Mock findUserByEmail to return a user
    (findUserByEmail as jest.Mock).mockResolvedValue({
      Username: '4a9046ba-047f-4959-b402-9e44e579ef7f'
    });

    // Mock getDocuments to return some documents
    (getDocuments as jest.Mock)
      .mockResolvedValueOnce([{ _id: '1' }, { _id: '2' }])
      .mockResolvedValueOnce([]);

    // Mock runGraphqlQuery to reject for the first document and resolve for the second
    (runGraphqlQuery as jest.Mock)
      .mockRejectedValueOnce(new Error('Test error'))
      .mockResolvedValueOnce({ data: {} });

    // Mock SQS send command
    sqsMock.on(SendMessageCommand).resolves({});

    const result = await migrationHandler(mockSQSEvent, mockConfig);

    expect(result.statusCode).toBe(200);
    expect(sqsMock.commandCalls(SendMessageCommand)).toHaveLength(1);
    expect(mockLogger.error).toHaveBeenCalledWith(
      'Failed to process document: {"_id":"1"}',
      expect.any(Object)
    );
    expect(mockLogger.info).toHaveBeenCalledWith(
      'Successfully processed document: 2'
    );
  });

  it('should handle empty document set', async () => {
    // Mock findUserByEmail to return a user
    (findUserByEmail as jest.Mock).mockResolvedValue({
      Username: '4a9046ba-047f-4959-b402-9e44e579ef7f'
    });

    // Mock getDocuments to return an empty array immediately
    (getDocuments as jest.Mock).mockResolvedValue([]);

    const result = await migrationHandler(mockSQSEvent, mockConfig);

    expect(result.statusCode).toBe(200);
    expect(result.body).toBe('Migration completed successfully');
    expect(getDocuments).toHaveBeenCalledTimes(1);
    expect(runGraphqlQuery).not.toHaveBeenCalled();
    expect(mockConfig.transformFunction).not.toHaveBeenCalled();
  });
});
