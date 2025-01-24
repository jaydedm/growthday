export const listChecklistItemsByOwnerAndDateQuery = /* GraphQL */ `
  query ListChecklistItems(
    $owner: String!
    $date: String!
    $limit: Int = 1000
    $nextToken: String
  ) {
    listChecklistItemByOwnerAndDate(
      owner: $owner
      date: { beginsWith: $date }
      limit: $limit
      nextToken: $nextToken
    ) {
      nextToken
      items {
        createdAt
        date
        endDate
        frequency
        id
        owner
        title
        updatedAt
        weekday
      }
    }
  }
`;

/**
 * Returns the query for the list recurring checklist items query.
 */
export const listRecurringChecklistItemsQuery = /* GraphQL */ `
  query listRecurringChecklistItemsQuery(
    $owner: String!
    $frequency: ItemFrequency!
    $limit: Int = 1000
    $nextToken: String
  ) {
    listChecklistItemByOwnerAndFrequencyAndWeekday(
      owner: $owner
      frequencyWeekday: { beginsWith: { frequency: $frequency } }
      limit: $limit
      nextToken: $nextToken
    ) {
      nextToken
      items {
        createdAt
        date
        endDate
        frequency
        id
        owner
        title
        updatedAt
        weekday
      }
    }
  }
`;
