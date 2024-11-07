export const listMessageByRoomIdAndMediaPositionQuery = /* GraphQL */ `
  query listMessageByRoomIdAndMediaPositionQuery(
    $roomId: ID!
    $sortDirection: ModelSortDirection
    $nextToken: String
  ) {
    listMessageByRoomIdAndMediaPosition(
      roomId: $roomId
      sortDirection: $sortDirection
      limit: 50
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
        owner
        type
        author {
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
  $updatedAt: String
) {
  updateMessage(input: {id: $id, content: $content, roomId: $roomId, updatedAt: $updatedAt}){
      id
      content
      roomId
      updatedAt
      createdAt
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
      updatedAt
      content
      mediaPosition
      metadata
      pinnedState
      type
      owner
      author {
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
    }
  }
`;

export const onUpdateMessageSubscription = /* GraphQL */ `
  subscription onUpdateMessageSubscription($roomId: ID!) {
    onUpdateMessage(filter: { roomId: { eq: $roomId } }) {
      id
      content
      roomId
      updatedAt
      createdAt
    }
  }
`;
