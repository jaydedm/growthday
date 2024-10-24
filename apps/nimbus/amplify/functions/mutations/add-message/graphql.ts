export const getChatRoom = /* GraphQL */ `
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

export const createMessage = /* GraphQL */ `
  mutation CreateMessage(
    $owner: String!
    $content: String = ""
    $roomId: ID = ""
    $type: MessageType = TEXT
    $mediaPosition: Int = 0
    $metadata: String = ""
  ) {
    createMessage(
      input: {
        owner: $owner
        content: $content
        roomId: $roomId
        type: $type
        mediaPosition: $mediaPosition
        metadata: $metadata
      }
    ) {
      id
      content
      mediaPosition
      pinnedState
      metadata
      owner
      roomId
      type
      author {
        displayName
        publicProfileId
        profileImage {
          height
          url
          cdnId
          width
        }
      }
      createdAt
      updatedAt
    }
  }
`;
