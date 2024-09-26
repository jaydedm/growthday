export const listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCountQuery = /* GraphQL */ `
  query listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCountQuery(
    $month: String!
    $sortDirection: ModelSortDirection
    $limit: Int
    $nextToken: String
  ) {
    listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount(
      month: $month
      sortDirection: $sortDirection
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        highestStreakCount
        totalCoinsCount
        totalReferralsCount
        totalLeadsCount
        profile {
          displayName
        }
      }
      nextToken
    }
  }
`;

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
        totalReferralsCount
        totalLeadsCount
        profile {
          displayName
        }
      }
      nextToken
    }
  }
`;

export const listLeaderboardByMonthAndTotalReferralsCountQuery = /* GraphQL */ `
  query listLeaderboardByMonthAndTotalReferralsCountQuery(
    $month: String!
    $sortDirection: ModelSortDirection
    $limit: Int
    $nextToken: String
  ) {
    listLeaderboardByMonthAndTotalReferralsCount(
      month: $month
      sortDirection: $sortDirection
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        highestStreakCount
        totalCoinsCount
        totalReferralsCount
        totalLeadsCount
        profile {
          displayName
        }
      }
      nextToken
    }
  }
`;
