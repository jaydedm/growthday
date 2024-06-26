// Query to get the social proof for an entity ID
export const getSocialProofQuery = `
  query GetSocialProof($entityId: ID!) {
    getSocialProof(entityId: $entityId) {
      entityId
      likesCount
      commentsCount
      version
    }
  }
`;

// Query to create a social proof with given likes count for an entity
export const createSocialProofMutation = `
  mutation CreateSocialProof($input: CreateSocialProofInput!) {
    createSocialProof(input: $input) {
      entityId
      version
      likesCount
      commentsCount
    }
  }
`;

// Query to update a social proof with given likes count for an entity
export const updateSocialProofMutation = `
  mutation UpdateSocialProof($condition: ModelSocialProofConditionInput!, $input: UpdateSocialProofInput!) {
    updateSocialProof(condition: $condition, input: $input) {
      entityId
      likesCount
      commentsCount
      version
    }
  }
`;
