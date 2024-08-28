import { v5 as uuidV5 } from 'uuid';
import { AppSyncModel, CreateChatRoomInput } from '../types';
import { UUID_NAMESPACE } from '../utils/uuid-namespace';
import { SyncHandler } from '../sync-handler';

export const ChatRoomModel: AppSyncModel = {
  name: 'ChatRoom',
  primaryKey: 'id',
  selectionSet: ['entityId']
};

export class ChatRoomHandler extends SyncHandler {
  constructor() {
    super(ChatRoomModel);
  }

  transform(entry: any): CreateChatRoomInput {
    super.transform(entry);

    return {
      id: uuidV5(entry.entityId, UUID_NAMESPACE),
      entityId: entry.entityId
    };
  }
}
