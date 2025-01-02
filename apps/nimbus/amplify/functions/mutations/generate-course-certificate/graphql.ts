export const createCourseCertificate = /* GraphQL */ `
  mutation CreateCourseCertificate(
    $entityId: String!
    $owner: String!
    $userProfileId: ID!
    $image: CdnImageInput!
  ) {
    createCourseCertificate(
      input: { entityId: $entityId, owner: $owner, userProfileId: $userProfileId, image: $image }
    ) {
      entityId
      owner
      userProfileId
      image {
        url
        cdnId
        width
        height
      }
      createdAt
      updatedAt
    }
  }
`;

export const getCourseCertificate = /* GraphQL */ `
  query getCourseCertificate($entityId: String!, $owner: String!) {
    getCourseCertificate(entityId: $entityId, owner: $owner) {
      entityId
      owner
      userProfileId
      image {
        url
        cdnId
      }
      createdAt
      updatedAt
    }
  }
`;
