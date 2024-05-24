export const SearchEntitiesQuery = /* GraphQL */ `
  query SearchEntities(
    $query: String
    $type: [String]
    $size: Int
    $fields: [String]
    $from: Int
    $sortDirections: [String]
    $sortFields: [String]
  ) {
    searchEntities(
      query: $query
      type: $type
      size: $size
      fields: $fields
      from: $from
      sortDirections: $sortDirections
      sortFields: $sortFields
    ) {
      slugId
      type
      title
      description
      order
      shareContent {
        title
        description
        images {
          type
          url
        }
      }
      images {
        type
        url
      }
    }
  }
`;
