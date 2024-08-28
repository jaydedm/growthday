export const getChatRoom = `
  query getChatRoom($id: ID!) {
    getChatRoom(id: $id) {
        bannedUsers
        entityId
        id
        moderators
        updatedAt
    }
  }
`;

export const createMessage = `
mutation CreateMessage($content: String = "", $roomId: ID = "", $type: MessageType = TEXT, $metadata: String = "") {
  createMessage(input: {content: $content, roomId: $roomId, type: $type, metadata: $metadata}) {
    content
    createdAt
    id
    isPinned
    metadata
    owner
    roomId
    type
    updatedAt
  }
}`;
