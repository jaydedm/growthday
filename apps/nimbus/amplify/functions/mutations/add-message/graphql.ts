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
mutation CreateMessage($content: String = "", $roomId: ID = "", $type: MessageType = TEXT, mediaPosition: Int = 0, $metadata: String = "") {
  createMessage(input: {content: $content, roomId: $roomId, type: $type, mediaPosition: $mediaPosition, metadata: $metadata }){
    mediaPosition
    content
    createdAt
    id
    isPinned
    metadata
    owner
    roomId
    type
    updatedAt
    authorId {
      displayName
      publicProfileId
      profileImage {
        height
        s3Key
        width
      }
    }
}`;
