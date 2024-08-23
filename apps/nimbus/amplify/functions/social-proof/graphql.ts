// Query to get the social proof for an entity ID
export const getSocialProofQuery = `
  query GetSocialProof($parentId: ID!) {
    getSocialProof(parentId: $parentId) {
      parentId
      likesCount
      commentsCount
      sharesCount
      viewerCount
      joinCount
      rsvpCount
      version
      createdAt
      updatedAt
    }
  }
`;

// Query to create a social proof with given likes count for an entity
export const createSocialProofMutation = `
  mutation CreateSocialProof($input: CreateSocialProofInput!) {
    createSocialProof(input: $input) {
      parentId
      likesCount
      commentsCount
      sharesCount
      viewerCount
      joinCount
      rsvpCount
      version
      createdAt
      updatedAt
    }
  }
`;

// Query to update a social proof with given likes count for an entity
export const updateSocialProofMutation = `
  mutation UpdateSocialProof($condition: ModelSocialProofConditionInput!, $input: UpdateSocialProofInput!) {
    updateSocialProof(condition: $condition, input: $input) {
      parentId
      likesCount
      commentsCount
      sharesCount
      viewerCount
      joinCount
      rsvpCount
      version
      createdAt
      updatedAt
    }
  }
`;

// Query to list active view sessions updated before a specific time
export const listActiveViewSessions = `
  query ListActiveViewSessions($before: String!, $nextToken: String) {
    listActiveViewSessions(filter: { updatedAt: { lt: $before } }, nextToken: $nextToken) {
      nextToken
      items {
        updatedAt
        id
      }
    }
  }
`;

// Query to list the next active session
export const listNextActiveSession = `
  query ListNextActiveSession {
    listActiveViewSessions(limit: 1) {
      nextToken
      items {
        id
      }
    }
  }
`;

// Mutation to delete an active session by ID
export const deleteActiveViewSession = `
  mutation DeleteActiveViewSession($id: ID!) {
    deleteActiveViewSession(input: { id: $id }) {
      id
    }
  }
`;
