export const listMessageByRoomIdAndMediaPositionQuery = /* GraphQL */ `
  query listMessageByRoomIdAndMediaPositionQuery(
    $roomId: ID!
    $sortDirection: ModelSortDirection
  ) {
    listMessageByRoomIdAndMediaPosition(
      roomId: $roomId
      sortDirection: $sortDirection
    ) {
      nextToken
      items {
        id
        createdAt
        content
        mediaPosition
        metadata
        pinnedState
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

export const onCreateMessageSubscription = /* GraphQL */ `
  subscription MySubscription($roomId: ID!) {
    onCreateMessage(filter: { roomId: { eq: $roomId } }) {
      id
      createdAt
      content
      mediaPosition
      metadata
      pinnedState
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
`;
