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
