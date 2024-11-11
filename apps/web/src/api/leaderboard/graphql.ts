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
      # This represents that the highest streak count should be greater than or
      # equal to 1, while the coin count can be greater than or equal to 0
      highestStreakCountAndTotalCoinsCount: { ge: "00001#00000" }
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
      # Total coins count should be greater than or equal to 1
      totalCoinsCount: { ge: 1 }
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
      # Total referral count should be greater than or equal to 1
      totalReferralsCount: { ge: 1 }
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
