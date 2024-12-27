export const listMessageByRoomIdAndMediaPositionQuery = /* GraphQL */ `
  query listMessageByRoomIdAndMediaPositionQuery(
    $roomId: ID!
    $sortDirection: ModelSortDirection
    $nextToken: String
  ) {
    listMessageByRoomIdAndMediaPosition(
      roomId: $roomId
      sortDirection: $sortDirection
      limit: 200
      nextToken: $nextToken
    ) {
      nextToken
      items {
        id
        createdAt
        content
        mediaPosition
        metadata
        pinnedState
        updatedAt
        isEdited
        roomId
        owner
        type
        author {
          displayName
          badges {
            chpc
            ultra
            growthday
          }
          profileImage {
            url
            height
            width
            cdnId
          }
        }
      }
    }
  }
`;

export const listMessageByRoomIdAndPinnedState = /* GraphQL */ `
  query listMessageByRoomIdAndPinnedState(
    $roomId: ID!
    $sortDirection: ModelSortDirection
  ) {
    listMessageByRoomIdAndPinnedState(
      roomId: $roomId
      sortDirection: $sortDirection
      pinnedState: { eq: "PINNED" }
    ) {
      items {
        owner
        id
        mediaPosition
        createdAt
        updatedAt
        pinnedState
        content
        author {
          badges {
            chpc
            ultra
            growthday
          }
          displayName
          profileImage {
            url
            height
            width
            cdnId
          }
        }
      }
    }
  }
`;

export const updateMessage = /* GraphQl */ `
mutation EditMessage(
  $id: ID!
  $content: String
  $roomId: ID!
  $pinnedState: MessagePinnedState
  $isEdited: Boolean
) {
  updateMessage(input: {id: $id, content: $content, roomId: $roomId, isEdited: $isEdited, pinnedState: $pinnedState}){
        id
        createdAt
        content
        mediaPosition
        metadata
        pinnedState
        updatedAt
        roomId
        isEdited
        owner
        type
        author {
          badges {
            chpc
            ultra
            growthday
          }
          displayName
          profileImage {
            url
            height
            width
            cdnId
          }
        }
    }
}`;

export const deleteMessage = /* GraphQl */ `
mutation DeleteMessage(
  $id: ID!,
  $roomId: ID!
) {
  deleteMessage(input: {id: $id}, condition: {roomId: {eq: $roomId} }) {
    id
    roomId
  }
}`;

export const onCreateMessageSubscription = /* GraphQL */ `
  subscription onCreateMessageSubscription($roomId: ID!) {
    onCreateMessage(filter: { roomId: { eq: $roomId } }) {
      id
      createdAt
      content
      mediaPosition
      metadata
      pinnedState
      updatedAt
      isEdited
      roomId
      owner
      type
      author {
        badges {
          chpc
          ultra
          growthday
        }
        displayName
        profileImage {
          url
          height
          width
          cdnId
        }
      }
    }
  }
`;

export const onDeleteMessageSubscription = /* GraphQL */ `
  subscription onDeleteMessageSubscription($roomId: ID!) {
    onDeleteMessage(filter: { roomId: { eq: $roomId } }) {
      id
      roomId
    }
  }
`;

export const onUpdateMessageSubscription = /* GraphQL */ `
  subscription onUpdateMessageSubscription($roomId: ID!) {
    onUpdateMessage(filter: { roomId: { eq: $roomId } }) {
      id
      createdAt
      content
      mediaPosition
      metadata
      pinnedState
      updatedAt
      roomId
      isEdited
      owner
      type
      author {
        displayName
        badges {
          chpc
          ultra
          growthday
        }
        profileImage {
          url
          height
          width
          cdnId
        }
      }
    }
  }
`;

export const banUser = /* GraphQL */ `
  mutation BanUser($roomId: ID!, $bannedUserIds: [ID!]!) {
    updateChatRoom(input: { bannedUsers: $bannedUserIds, id: $roomId }) {
      id
      bannedUsers
    }
  }
`;

export const onUpdateChatRoom = /* GraphQL */ `
  subscription MySubscription($roomId: ID!) {
    onUpdateChatRoom(filter: { id: { eq: $roomId } }) {
      id
      bannedUsers
    }
  }
`;
