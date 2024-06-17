// Query to get the social proof for an entity ID
export const getSocialProofQuery = `
  query GetSocialProofs($entityId: ID!) {
    getSocialProof(entityId: $entityId) {
      entityId
      likesCount
      version
    }
  }
`;

// Query to create a social proof with given likes count for an entity
export const createSocialProofMutation = `
  mutation CreateSocialProof($entityId: ID!, $likesCount: Int!) {
    createSocialProof(input: {entityId: $entityId, likesCount: $likesCount}) {
      entityId
      version
      likesCount
    }
  }
`;

// Query to update a social proof with given likes count for an entity
export const updateSocialProofMutation = `
  mutation UpdateSocialProof($entityId: ID!, $newLikesCount: Int!, $version: Int!, $newVersion: Int!) {
    updateSocialProof(condition: {version: {eq: $version}}, input: {entityId: $entityId, likesCount: $newLikesCount, version: $newVersion}) {
      entityId
      likesCount
      version
    }
  }
`;
