export const getActiveViewSessionById = /* GraphQL */ `
  query GetActiveViewSession($id: ID!) {
    getActiveViewSession(id: $id) {
      id
      entityId
      heartbeatCount
      userProfileId
      updatedAt
    }
  }
`;

export const listActiveViewSessionByUserProfileId = /* GraphQL */ `
  query ListActiveViewSessionByUserProfileId(
    $userProfileId: ID = ""
    $entityId: ID = ""
  ) {
    listActiveViewSessionByUserProfileId(
      userProfileId: $userProfileId
      filter: { entityId: { eq: $entityId } }
    ) {
      items {
        id
        entityId
        heartbeatCount
        userProfileId
        updatedAt
      }
    }
  }
`;

export const createActiveViewSession = /* GraphQL */ `
  mutation CreateActiveViewSession(
    $entityId: ID = ""
    $userProfileId: ID = ""
  ) {
    createActiveViewSession(
      input: {
        entityId: $entityId
        heartbeatCount: 1
        userProfileId: $userProfileId
      }
    ) {
      createdAt
      entityId
      heartbeatCount
      id
      owner
      updatedAt
      userProfileId
    }
  }
`;

export const updateActiveViewSession = /* GraphQL */ `
  mutation UpdateActiveViewSession($id: ID!, $heartbeatCount: Int) {
    updateActiveViewSession(
      input: { id: $id, heartbeatCount: $heartbeatCount }
    ) {
      id
      entityId
      heartbeatCount
      userProfileId
      updatedAt
    }
  }
`;
