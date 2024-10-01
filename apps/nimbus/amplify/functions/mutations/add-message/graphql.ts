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
mutation CreateMessage($content: String = "", $roomId: ID = "", $type: MessageType = TEXT, $mediaPosition: Int = 0, $metadata: String = "") {
  createMessage(input: {content: $content, roomId: $roomId, type: $type, mediaPosition: $mediaPosition, metadata: $metadata }){
    id  
    content
    mediaPosition 
    isPinned
    metadata
    owner
    roomId
    type
    author {
      displayName
      publicProfileId
      profileImage {
        height
        s3Key
        width
      }
    }
    createdAt
    updatedAt
  }
}`;
