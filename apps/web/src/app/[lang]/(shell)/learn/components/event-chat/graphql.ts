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
