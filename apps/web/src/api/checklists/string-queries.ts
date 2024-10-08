export function listChecklistItemsByOwnerAndDateQuery(nextToken?: string) {
  const queryString = `
      query ListChecklistItems(
        $owner: String!,
        $date: String!
        ${nextToken ? ', $nextToken: String' : ''}
      ) {
        listChecklistItemByOwnerAndDate(
          owner: $owner,
          date: {
            beginsWith: $date
          }
          ${nextToken ? ', nextToken: $nextToken' : ''}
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
  return queryString;
}

/**
 * Returns the query for the list recurring checklist items query.
 */
export function listRecurringChecklistItemsQuery(
  weekday?: string,
  nextToken?: string
) {
  const queryString = `
    query listRecurringChecklistItemsQuery(
      $owner: String!,
      $frequency: ItemFrequency!
      ${weekday ? ', $weekday: DayOfWeek!' : ''}
      ${nextToken ? ', $nextToken: String' : ''}
    ) {
      listChecklistItemByOwnerAndFrequencyAndWeekday(
        owner: $owner,
        frequencyWeekday: {
          beginsWith: {
            frequency: $frequency
            ${weekday ? ', weekday: $weekday' : ''}
          }
        },
        ${nextToken ? ', nextToken: $nextToken' : ''}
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
  return queryString;
}
