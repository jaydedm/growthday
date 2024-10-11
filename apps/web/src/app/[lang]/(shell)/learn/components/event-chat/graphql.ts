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
        content
        createdAt
        mediaPosition
        author {
          displayName
          profileImage {
            s3Key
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
      content
      createdAt
      author {
        displayName
        profileImage {
          s3Key
        }
      }
    }
  }
`;
