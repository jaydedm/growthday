export const createCourseCertificate = /* GraphQL */ `
  mutation CreateCourseCertificate(
    $entityId: String!
    $owner: String!
    $image: CdnImageInput!
  ) {
    createCourseCertificate(
      input: { entityId: $entityId, owner: $owner, image: $image }
    ) {
      entityId
      owner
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
      image {
        url
        cdnId
      }
      createdAt
      updatedAt
    }
  }
`;
