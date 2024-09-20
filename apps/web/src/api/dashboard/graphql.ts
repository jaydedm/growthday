export const listLeaderboardByMonthAndTotalCoinsCountQuery = /* GraphQL */ `
  query listLeaderboardByMonthAndTotalCoinsCountQuery(
    $month: String!
    $sortDirection: ModelSortDirection
    $limit: Int
    $nextToken: String
  ) {
    listLeaderboardByMonthAndTotalCoinsCount(
      month: $month
      sortDirection: $sortDirection
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        highestStreakCount
        totalCoinsCount
        profile {
          displayName
        }
      }
      nextToken
    }
  }
`;
