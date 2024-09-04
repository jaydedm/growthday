import { ChatRoomHandler } from './chat-room';

jest.mock('../../../../functions/utils/appsync-client', () => {
  return {
    runGraphqlQuery: jest.fn().mockResolvedValue({ data: {} }),
    appsyncClient: {
      graphql: jest.fn().mockResolvedValue({
        data: {} // You can adjust this to match what you expect the query to return
      })
    }
  };
});

describe('ChatRoomHandler', () => {
  // transform method correctly generates UUID using entityId and UUID_NAMESPACE
  it('should generate a repeatable ID when entityId is stable', () => {
    const handler = new ChatRoomHandler();
    const entry = { entityId: 'test-entity-id' };
    const result = handler.transform(entry);

    expect(result.id).toBe('3f4d17b1-2907-587f-a8e7-edc306f2481f');
    expect(result.entityId).toBe(entry.entityId);
  });
});
