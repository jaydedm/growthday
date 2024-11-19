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
    $pinnedState: MessagePinnedState = UNPINNED
  ) {
    createMessage(
      input: {
        owner: $owner
        content: $content
        roomId: $roomId
        type: $type
        mediaPosition: $mediaPosition
        metadata: $metadata
        pinnedState: $pinnedState
      }
    ) {
      id
      content
      mediaPosition
      pinnedState
      isEdited
      metadata
      owner
      roomId
      type
      author {
        badges {
          chpc
          ultra
          growthday
        }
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
